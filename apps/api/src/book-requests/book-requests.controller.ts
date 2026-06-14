import { Controller, Post, Get, Param, Body, Query, UseGuards } from '@nestjs/common';
import { BookRequestsService } from './book-requests.service';
import { CreateBookRequestDto } from './dto/book-requests.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('book-requests')
export class BookRequestsController {
  constructor(private readonly bookRequestsService: BookRequestsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreateBookRequestDto) {
    return this.bookRequestsService.create(userId, dto);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async myRequests(@CurrentUser('sub') userId: string) {
    return this.bookRequestsService.findMine(userId);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async findAll(@Query() query: any) {
    return this.bookRequestsService.findAll(query);
  }

  @Post(':id/fulfill')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async fulfill(@Param('id') id: string) {
    return this.bookRequestsService.fulfill(id);
  }
}
