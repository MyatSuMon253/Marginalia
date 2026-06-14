import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { prisma } from '@marginalia/database';
import { CreatePaymentDto, PaymentQueryDto } from './dto/payments.dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  async create(userId: string, dto: CreatePaymentDto) {
    const payment = await prisma.payment.create({
      data: {
        userId,
        amount: dto.amount,
        screenshotUrl: dto.screenshotUrl,
      },
    });

    this.logger.log(`Payment created: ${payment.id} — $${dto.amount}`);
    return payment;
  }

  async findAll(query: PaymentQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.userId) where.userId = query.userId;

    const [data, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findMine(userId: string, query: PaymentQueryDto) {
    return this.findAll({ ...query, userId });
  }

  async approve(id: string, pointsAwarded: number = 0) {
    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== 'PENDING') throw new Error('Payment already reviewed');

    const [approved] = await prisma.$transaction([
      prisma.payment.update({
        where: { id },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
          pointsAwarded,
        },
      }),
      prisma.user.update({
        where: { id: payment.userId },
        data: {
          points: { increment: pointsAwarded },
          totalSpent: { increment: payment.amount },
        },
      }),
    ]);

    this.logger.log(`Payment ${id} approved — ${pointsAwarded} points awarded`);
    return approved;
  }

  async reject(id: string, adminNote?: string) {
    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== 'PENDING') throw new Error('Payment already reviewed');

    const rejected = await prisma.payment.update({
      where: { id },
      data: {
        status: 'REJECTED',
        reviewedAt: new Date(),
        adminNote,
      },
    });

    this.logger.log(`Payment ${id} rejected: ${adminNote || 'No reason given'}`);
    return rejected;
  }
}
