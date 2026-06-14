import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { TradeInService } from './trade-in.service';
import { CreateTradeInDto, ReviewTradeInDto } from './dto/trade-in.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('trade-in')
export class TradeInController {
  constructor(private readonly tradeInService: TradeInService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreateTradeInDto) {
    return this.tradeInService.create(userId, dto);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async myTrades(@CurrentUser('sub') userId: string) {
    return this.tradeInService.findMine(userId);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async findAll(@Query() query: any) {
    return this.tradeInService.findAll(query);
  }

  @Post(':id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async review(@Param('id') id: string, @Body() dto: ReviewTradeInDto) {
    return this.tradeInService.review(id, dto.tradeValue, dto.status);
  }
}
