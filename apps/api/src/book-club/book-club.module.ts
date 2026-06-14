import { Module } from '@nestjs/common';
import { BookClubController } from './book-club.controller';
import { BookClubService } from './book-club.service';

@Module({
  controllers: [BookClubController],
  providers: [BookClubService],
})
export class BookClubModule {}
