import { Controller, Post, Get, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { QuotesService } from './quotes.service';
import { CreateQuoteDto, QuoteQueryDto } from './dto/quotes.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() dto: CreateQuoteDto, @CurrentUser('sub') userId: string) {
    return this.quotesService.create(dto, userId);
  }

  @Get()
  async findAll(@Query() query: QuoteQueryDto) {
    return this.quotesService.findAll(query);
  }

  @Get('random')
  async getRandom() {
    return this.quotesService.getRandom();
  }

  @Get('book/:bookId')
  async findByBook(@Param('bookId') bookId: string) {
    return this.quotesService.findByBook(bookId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async remove(@Param('id') id: string) {
    return this.quotesService.remove(id);
  }
}
