import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BorrowingModule } from '../borrowing/borrowing.module';
import { NotificationsService } from './notifications.service';
import { ReminderSchedulerService } from './reminder-scheduler.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    BorrowingModule,
  ],
  providers: [NotificationsService, ReminderSchedulerService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
