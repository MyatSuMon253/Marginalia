import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BorrowingService } from '../borrowing/borrowing.service';
import { NotificationsService } from './notifications.service';

@Injectable()
export class ReminderSchedulerService {
  private readonly logger = new Logger(ReminderSchedulerService.name);

  constructor(
    private readonly borrowingService: BorrowingService,
    private readonly notificationsService: NotificationsService,
  ) {}

  // Run every day at 9:00 AM
  @Cron('0 9 * * *')
  async handleOverdueDetection() {
    this.logger.log('Running overdue detection...');

    // Mark overdue borrows
    const newlyOverdue = await this.borrowingService.markOverdueBorrows();
    if (newlyOverdue.length > 0) {
      this.logger.log(`Marked ${newlyOverdue.length} borrows as overdue`);
    }

    // Send due-soon reminders (2 days before)
    const dueSoon = await this.borrowingService.findBorrowsDueSoon();
    for (const borrow of dueSoon) {
      await this.notificationsService.sendDueSoonReminder({
        user: { name: borrow.user.name, email: borrow.user.email },
        book: { title: borrow.book.title },
        dueDate: borrow.dueDate,
      });
    }

    // Send overdue penalties (7+ days overdue)
    const longOverdue = await this.borrowingService.findLongOverdueBorrows();
    for (const borrow of longOverdue) {
      await this.notificationsService.sendOverdueNotice({
        user: { name: borrow.user.name, email: borrow.user.email },
        book: { title: borrow.book.title },
        dueDate: borrow.dueDate,
        overdueDays: borrow.overdueDays,
        overdueFine: borrow.overdueFine,
      });
    }

    this.logger.log(`Overdue detection complete: ${dueSoon.length} reminders, ${longOverdue.length} penalty notices`);
  }
}
