export class CreatePaymentDto {
  amount: number;
  screenshotUrl: string;
}

export class ReviewPaymentDto {
  status: 'APPROVED' | 'REJECTED';
  adminNote?: string;
}

export class PaymentQueryDto {
  page?: number;
  limit?: number;
  status?: string;
  userId?: string;
}
