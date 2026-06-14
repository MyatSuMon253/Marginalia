import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { BorrowingService } from './borrowing.service';
import { CreateBorrowDto, BorrowQueryDto } from './dto/borrowing.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('borrows')
export class BorrowingController {
  constructor(private readonly borrowingService: BorrowingService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async borrow(@CurrentUser('sub') userId: string, @Body() dto: CreateBorrowDto) {
    return this.borrowingService.borrow(userId, dto);
  }

  @Post(':id/return')
  @UseGuards(JwtAuthGuard)
  async returnBook(@Param('id') id: string) {
    return this.borrowingService.returnBook(id);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async myBorrows(@CurrentUser('sub') userId: string, @Query() query: BorrowQueryDto) {
    return this.borrowingService.findMyBorrows(userId, query);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async findAll(@Query() query: BorrowQueryDto) {
    return this.borrowingService.findAll(query);
  }
}
