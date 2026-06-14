import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { BooksModule } from './books/books.module';
import { BorrowingModule } from './borrowing/borrowing.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ReviewsModule } from './reviews/reviews.module';
import { PaymentsModule } from './payments/payments.module';
import { QuotesModule } from './quotes/quotes.module';
import { PointsModule } from './points/points.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { BookClubModule } from './book-club/book-club.module';
import { AudioModule } from './audio/audio.module';
import { BookRequestsModule } from './book-requests/book-requests.module';
import { TradeInModule } from './trade-in/trade-in.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      expandVariables: true,
    }),

    // Serve uploaded files as static assets
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
      serveStaticOptions: { index: false },
    }),

    AuthModule,
    BooksModule,
    BorrowingModule,
    NotificationsModule,
    ReviewsModule,
    PaymentsModule,
    QuotesModule,
    PointsModule,
    RecommendationsModule,
    BookClubModule,
    AudioModule,
    BookRequestsModule,
    TradeInModule,
    UploadModule,
  ],
})
export class AppModule {}
