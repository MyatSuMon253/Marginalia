SELECT GET_LOCK('cron:check-overdue-bills:2026-06-10', 0); 

-- ============================================================
-- 1. VALIDATE EXISTING DATA
-- ============================================================

UPDATE bills
SET total_amount = ROUND(amount + late_fee, 2);

SELECT *
FROM bill_payments
WHERE paid_amount <= 0;

SELECT *
FROM bill_templates
WHERE late_fee_amount < 0;

-- Check duplicate billing periods
SELECT
    unit_id,
    template_id,
    period_name,
    COUNT(*) AS duplicate_count
FROM bills
WHERE template_id IS NOT NULL
  AND period_name IS NOT NULL
GROUP BY unit_id, template_id, period_name
HAVING COUNT(*) > 1;

SELECT b.id, b.paid_amount, COALESCE(SUM(bp.paid_amount), 0) confirmed_payments
FROM bills b
LEFT JOIN bill_payments bp
  ON bp.bill_id = b.id
 AND bp.review_status = 'confirmed'
GROUP BY b.id, b.paid_amount
HAVING confirmed_payments > b.paid_amount;

-- Stop here and correct returned records before continuing.


-- ============================================================
-- 2. BILLING ACCOUNTS
-- ============================================================

CREATE TABLE billing_accounts (
    id INT NOT NULL AUTO_INCREMENT,
    condo_id INT NOT NULL,
    unit_id INT NOT NULL,
    credit_balance DECIMAL(12,2) NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_billing_accounts_condo_unit (condo_id, unit_id),
    CONSTRAINT chk_billing_accounts_credit_non_negative
        CHECK (credit_balance >= 0),
    CONSTRAINT fk_billing_accounts_condo
        FOREIGN KEY (condo_id) REFERENCES condos(id) ON DELETE CASCADE,
    CONSTRAINT fk_billing_accounts_unit
        FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO billing_accounts (condo_id, unit_id, credit_balance)
SELECT b.condo_id, u.id, 0
FROM units u
JOIN buildings b ON b.id = u.building_id;


-- ============================================================
-- 3. EXTEND BILL PAYMENTS
-- ============================================================

ALTER TABLE bill_payments
    MODIFY bill_id INT NULL,
    MODIFY submitted_by_resident_id INT NULL,
    MODIFY file_url TEXT NULL,
    ADD COLUMN account_id INT NULL AFTER bill_id,
    ADD COLUMN source ENUM('admin','resident','advance')
        NOT NULL DEFAULT 'admin' AFTER submitted_by_resident_id,
    ADD INDEX idx_bill_payments_account_id (account_id),
    ADD CONSTRAINT fk_bill_payments_account
        FOREIGN KEY (account_id)
        REFERENCES billing_accounts(id)
        ON DELETE RESTRICT;

UPDATE bill_payments bp
JOIN bills bill ON bill.id = bp.bill_id
JOIN units u ON u.id = bill.unit_id
JOIN buildings b ON b.id = u.building_id
JOIN billing_accounts ba
  ON ba.condo_id = b.condo_id
 AND ba.unit_id = u.id
SET bp.account_id = ba.id,
    bp.source = CASE
        WHEN bp.submitted_by_resident_id IS NOT NULL THEN 'resident'
        ELSE 'admin'
    END;


-- ============================================================
-- 4. BACKFILL PAYMENTS STORED ONLY ON BILLS
-- ============================================================

INSERT INTO bill_payments (
    bill_id,
    account_id,
    paid_amount,
    paid_date,
    payment_method,
    payment_reference,
    notes,
    file_url,
    submitted_by_resident_id,
    source,
    review_status,
    reviewed_at,
    created_at
)
SELECT
    bill.id,
    ba.id,
    ROUND(bill.paid_amount - COALESCE(existing.confirmed_amount, 0), 2),
    COALESCE(bill.paid_date, NOW()),
    CASE
        WHEN bill.payment_method IN (
            'cash',
            'bank_transfer',
            'credit_card',
            'cheque',
            'mobile_payment'
        ) THEN bill.payment_method
        ELSE 'cash'
    END,
    COALESCE(
        NULLIF(bill.payment_reference, ''),
        CONCAT('BACKFILL-', bill.id)
    ),
    'Backfilled from historical bill paid amount',
    bill.payment_screenshot_url,
    NULL,
    'admin',
    'confirmed',
    COALESCE(bill.paid_date, NOW()),
    COALESCE(bill.paid_date, bill.created_at, NOW())
FROM bills bill
JOIN units u ON u.id = bill.unit_id
JOIN buildings b ON b.id = u.building_id
JOIN billing_accounts ba
  ON ba.condo_id = b.condo_id
 AND ba.unit_id = u.id
LEFT JOIN (
    SELECT bill_id, SUM(paid_amount) confirmed_amount
    FROM bill_payments
    WHERE review_status = 'confirmed'
    GROUP BY bill_id
) existing ON existing.bill_id = bill.id
WHERE bill.paid_amount > COALESCE(existing.confirmed_amount, 0);


-- ============================================================
-- 5. PAYMENT ALLOCATIONS
-- ============================================================

CREATE TABLE payment_allocations (
    id INT NOT NULL AUTO_INCREMENT,
    payment_id INT NOT NULL,
    bill_id INT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    allocation_type ENUM('apply','reversal') NOT NULL DEFAULT 'apply',
    reverses_allocation_id INT NULL,
    reason TEXT NOT NULL,
    created_by_user_id INT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    INDEX idx_payment_allocations_payment_id (payment_id),
    INDEX idx_payment_allocations_bill_id (bill_id),
    CONSTRAINT chk_payment_allocations_amount_positive CHECK (amount > 0),
    CONSTRAINT chk_payment_allocation_reversal_reference CHECK (
        allocation_type = 'apply' OR reverses_allocation_id IS NOT NULL
    ),
    CONSTRAINT fk_payment_allocations_payment
        FOREIGN KEY (payment_id) REFERENCES bill_payments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_payment_allocations_bill
        FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE RESTRICT,
    CONSTRAINT fk_payment_allocations_reversal
        FOREIGN KEY (reverses_allocation_id)
        REFERENCES payment_allocations(id) ON DELETE RESTRICT,
    CONSTRAINT fk_payment_allocations_user
        FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO payment_allocations (
    payment_id,
    bill_id,
    amount,
    allocation_type,
    reason,
    created_by_user_id,
    created_at
)
SELECT
    bp.id,
    bp.bill_id,
    bp.paid_amount,
    'apply',
    'Historical payment allocation',
    bp.reviewed_by_user_id,
    COALESCE(bp.reviewed_at, bp.created_at)
FROM bill_payments bp
WHERE bp.review_status = 'confirmed'
  AND bp.bill_id IS NOT NULL;


-- ============================================================
-- 6. IMMUTABLE BILLING LEDGER
-- ============================================================

CREATE TABLE billing_ledger_entries (
    id INT NOT NULL AUTO_INCREMENT,
    account_id INT NOT NULL,
    bill_id INT NULL,
    scope ENUM('account','bill') NOT NULL,
    entry_type ENUM(
        'charge',
        'late_fee',
        'payment_receipt',
        'payment_allocation',
        'credit_application',
        'adjustment',
        'waiver',
        'refund',
        'reversal'
    ) NOT NULL,
    direction ENUM('debit','credit') NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    reason TEXT NOT NULL,
    source_type VARCHAR(50) NOT NULL,
    source_id INT NULL,
    reverses_entry_id INT NULL,
    idempotency_key VARCHAR(191) NOT NULL,
    created_by_user_id INT NULL,
    metadata JSON NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_billing_ledger_idempotency_key (idempotency_key),
    INDEX idx_billing_ledger_account_created (account_id, created_at),
    INDEX idx_billing_ledger_bill_created (bill_id, created_at),
    INDEX idx_billing_ledger_source (source_type, source_id),
    CONSTRAINT chk_billing_ledger_amount_positive CHECK (amount > 0),
    CONSTRAINT chk_billing_ledger_scope_bill CHECK (
        scope = 'account' OR (scope = 'bill' AND bill_id IS NOT NULL)
    ),
    CONSTRAINT fk_billing_ledger_account
        FOREIGN KEY (account_id) REFERENCES billing_accounts(id) ON DELETE RESTRICT,
    CONSTRAINT fk_billing_ledger_bill
        FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE RESTRICT,
    CONSTRAINT fk_billing_ledger_reversal
        FOREIGN KEY (reverses_entry_id)
        REFERENCES billing_ledger_entries(id) ON DELETE RESTRICT,
    CONSTRAINT fk_billing_ledger_user
        FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Original bill charges
INSERT INTO billing_ledger_entries (
    account_id, bill_id, scope, entry_type, direction,
    amount, reason, source_type, source_id, idempotency_key, created_at
)
SELECT
    ba.id, bill.id, 'bill', 'charge', 'debit',
    bill.amount, 'Historical bill charge', 'bill', bill.id,
    CONCAT('bill-charge:', bill.id), bill.created_at
FROM bills bill
JOIN units u ON u.id = bill.unit_id
JOIN buildings b ON b.id = u.building_id
JOIN billing_accounts ba
  ON ba.condo_id = b.condo_id
 AND ba.unit_id = u.id;


-- Existing late fees
INSERT INTO billing_ledger_entries (
    account_id, bill_id, scope, entry_type, direction,
    amount, reason, source_type, source_id, idempotency_key, created_at
)
SELECT
    ba.id, bill.id, 'bill', 'late_fee', 'debit',
    bill.late_fee, 'Historical late fee', 'bill_late_fee', bill.id,
    CONCAT('late-fee-backfill:', bill.id), bill.updated_at
FROM bills bill
JOIN units u ON u.id = bill.unit_id
JOIN buildings b ON b.id = u.building_id
JOIN billing_accounts ba
  ON ba.condo_id = b.condo_id
 AND ba.unit_id = u.id
WHERE bill.late_fee > 0;


-- Payment receipts
INSERT INTO billing_ledger_entries (
    account_id, scope, entry_type, direction,
    amount, reason, source_type, source_id,
    idempotency_key, created_by_user_id, created_at
)
SELECT
    bp.account_id, 'account', 'payment_receipt', 'credit',
    bp.paid_amount, COALESCE(bp.notes, 'Historical payment received'),
    'bill_payment', bp.id,
    CONCAT('payment-receipt:', bp.id),
    bp.reviewed_by_user_id,
    COALESCE(bp.reviewed_at, bp.created_at)
FROM bill_payments bp
WHERE bp.review_status = 'confirmed'
  AND bp.account_id IS NOT NULL;


-- Account side of allocations
INSERT INTO billing_ledger_entries (
    account_id, scope, entry_type, direction,
    amount, reason, source_type, source_id,
    idempotency_key, created_by_user_id, created_at
)
SELECT
    bp.account_id, 'account', 'payment_allocation', 'debit',
    pa.amount, pa.reason, 'payment_allocation', pa.id,
    CONCAT('allocation-account:', pa.id),
    pa.created_by_user_id, pa.created_at
FROM payment_allocations pa
JOIN bill_payments bp ON bp.id = pa.payment_id;


-- Bill side of allocations
INSERT INTO billing_ledger_entries (
    account_id, bill_id, scope, entry_type, direction,
    amount, reason, source_type, source_id,
    idempotency_key, created_by_user_id, created_at
)
SELECT
    bp.account_id, pa.bill_id, 'bill', 'payment_allocation', 'credit',
    pa.amount, pa.reason, 'payment_allocation', pa.id,
    CONCAT('allocation-bill:', pa.id),
    pa.created_by_user_id, pa.created_at
FROM payment_allocations pa
JOIN bill_payments bp ON bp.id = pa.payment_id;


-- Neutralize unpaid balances of historical voided bills
INSERT INTO billing_ledger_entries (
    account_id, bill_id, scope, entry_type, direction,
    amount, reason, source_type, source_id, idempotency_key, created_at
)
SELECT
    ba.id, bill.id, 'bill', 'reversal', 'credit',
    ROUND(bill.total_amount - bill.paid_amount, 2),
    'Historical voided bill',
    'bill_void',
    bill.id,
    CONCAT('bill-void:', bill.id),
    bill.updated_at
FROM bills bill
JOIN units u ON u.id = bill.unit_id
JOIN buildings b ON b.id = u.building_id
JOIN billing_accounts ba
  ON ba.condo_id = b.condo_id
 AND ba.unit_id = u.id
WHERE bill.status = 'voided'
  AND bill.total_amount > bill.paid_amount;


-- Calculate available account credit
UPDATE billing_accounts ba
LEFT JOIN (
    SELECT
        account_id,
        SUM(
            CASE
                WHEN scope = 'account' AND direction = 'credit' THEN amount
                WHEN scope = 'account' AND direction = 'debit' THEN -amount
                ELSE 0
            END
        ) balance
    FROM billing_ledger_entries
    GROUP BY account_id
) ledger ON ledger.account_id = ba.id
SET ba.credit_balance = GREATEST(COALESCE(ledger.balance, 0), 0);


-- ============================================================
-- 7. SCHEDULED JOB EXECUTION HISTORY
-- ============================================================

CREATE TABLE scheduled_job_executions (
    id INT NOT NULL AUTO_INCREMENT,
    job_name VARCHAR(100) NOT NULL,
    scheduled_for DATETIME NOT NULL,
    status ENUM(
        'running',
        'succeeded',
        'failed',
        'retrying',
        'abandoned',
        'skipped'
    ) NOT NULL,
    attempt INT NOT NULL,
    instance_id VARCHAR(191) NOT NULL,
    started_at DATETIME NOT NULL,
    completed_at DATETIME NULL,
    processed_count INT NOT NULL DEFAULT 0,
    success_count INT NOT NULL DEFAULT 0,
    failure_count INT NOT NULL DEFAULT 0,
    error_message TEXT NULL,
    error_stack LONGTEXT NULL,
    metadata JSON NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_scheduled_job_attempt (
        job_name,
        scheduled_for,
        attempt
    ),
    INDEX idx_scheduled_job_name_time (job_name, scheduled_for)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 8. FINAL CONSTRAINTS
-- ============================================================

ALTER TABLE bills
    ADD CONSTRAINT chk_bills_amount_positive CHECK (amount > 0),
    ADD CONSTRAINT chk_bills_paid_amount_non_negative CHECK (paid_amount >= 0),
    ADD CONSTRAINT chk_bills_late_fee_non_negative CHECK (late_fee >= 0),
    ADD CONSTRAINT chk_bills_total_amount_non_negative CHECK (total_amount >= 0),
    ADD CONSTRAINT chk_bills_total_matches_components
        CHECK (total_amount = ROUND(amount + late_fee, 2)),
    ADD CONSTRAINT chk_bills_paid_not_above_total
        CHECK (paid_amount <= total_amount),
    ADD UNIQUE INDEX uq_bills_unit_template_period (
        unit_id,
        template_id,
        period_name
    );

ALTER TABLE bill_payments
    ADD CONSTRAINT chk_bill_payments_amount_positive
        CHECK (paid_amount > 0);

ALTER TABLE bill_templates
    ADD CONSTRAINT chk_bill_templates_late_fee_non_negative
        CHECK (late_fee_amount IS NULL OR late_fee_amount >= 0);