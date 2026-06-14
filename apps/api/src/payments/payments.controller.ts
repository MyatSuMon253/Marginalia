import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto, ReviewPaymentDto, PaymentQueryDto } from './dto/payments.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(userId, dto);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async myPayments(@CurrentUser('sub') userId: string, @Query() query: PaymentQueryDto) {
    return this.paymentsService.findMine(userId, query);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async findAll(@Query() query: PaymentQueryDto) {
    return this.paymentsService.findAll(query);
  }

  @Post(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async approve(@Param('id') id: string) {
    return this.paymentsService.approve(id, Math.floor(Math.random() * 100) + 50);
  }

  @Post(':id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async reject(@Param('id') id: string, @Body() dto: ReviewPaymentDto) {
    return this.paymentsService.reject(id, dto.adminNote);
  }
}
