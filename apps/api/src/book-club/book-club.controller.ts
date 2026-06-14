import { Controller, Post, Get, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { BookClubService } from './book-club.service';
import { CreateBookClubPickDto } from './dto/book-club.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('book-club')
export class BookClubController {
  constructor(private readonly bookClubService: BookClubService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() dto: CreateBookClubPickDto) {
    return this.bookClubService.create(dto);
  }

  @Get('current')
  async getCurrent() {
    return this.bookClubService.getCurrentMonth();
  }

  @Get('upcoming')
  async getUpcoming() {
    return this.bookClubService.getUpcoming();
  }

  @Get(':month/:year')
  async getByMonth(@Param('month') month: number, @Param('year') year: number) {
    return this.bookClubService.getByMonth(month, year);
  }

  @Get(':id/related')
  async getRelated(@Param('id') id: string) {
    return this.bookClubService.getRelatedBooks(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async remove(@Param('id') id: string) {
    return this.bookClubService.remove(id);
  }
}
