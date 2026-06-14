import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly resend: Resend | null = null;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      this.resend = new Resend(apiKey);
    } else {
      this.logger.warn('RESEND_API_KEY not set — email notifications disabled');
    }
  }

  async sendDueSoonReminder(borrow: {
    user: { name: string; email: string };
    book: { title: string };
    dueDate: Date;
  }) {
    if (!this.resend) {
      this.logger.log(`[EMAIL SIMULATED] Due soon reminder for ${borrow.user.name}: "${borrow.book.title}" due ${borrow.dueDate.toLocaleDateString()}`);
      return;
    }

    try {
      await this.resend.emails.send({
        from: 'Marginalia <notifications@marginalia.library>',
        to: borrow.user.email,
        subject: `Reminder: "${borrow.book.title}" due in 2 days`,
        html: `
          <h2>Hello ${borrow.user.name},</h2>
          <p>This is a friendly reminder that <strong>"${borrow.book.title}"</strong> is due back in 2 days (${borrow.dueDate.toLocaleDateString()}).</p>
          <p>Please return it on time to avoid overdue fees.</p>
          <p>Happy reading,<br/>Marginalia Team</p>
        `,
      });
      this.logger.log(`Due-son reminder sent to ${borrow.user.email}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${borrow.user.email}`, error);
    }
  }

  async sendOverdueNotice(borrow: {
    user: { name: string; email: string };
    book: { title: string };
    dueDate: Date;
    overdueDays: number;
    overdueFine: number;
  }) {
    if (!this.resend) {
      this.logger.log(`[EMAIL SIMULATED] Overdue notice for ${borrow.user.name}: "${borrow.book.title}" — $${borrow.overdueFine} fine`);
      return;
    }

    try {
      await this.resend.emails.send({
        from: 'Marginalia <notifications@marginalia.library>',
        to: borrow.user.email,
        subject: `Overdue Notice: "${borrow.book.title}" — $${borrow.overdueFine} fine`,
        html: `
          <h2>Hello ${borrow.user.name},</h2>
          <p>Your borrowed book <strong>"${borrow.book.title}"</strong> is now <strong>${borrow.overdueDays} days overdue</strong>.</p>
          <p>Current overdue fine: <strong>$${borrow.overdueFine}</strong> ($${borrow.overdueFine} per day).</p>
          <p>Please return it as soon as possible to avoid additional charges.</p>
          <p>Thank you,<br/>Marginalia Team</p>
        `,
      });
      this.logger.log(`Overdue notice sent to ${borrow.user.email}`);
    } catch (error) {
      this.logger.error(`Failed to send overdue email to ${borrow.user.email}`, error);
    }
  }
}
