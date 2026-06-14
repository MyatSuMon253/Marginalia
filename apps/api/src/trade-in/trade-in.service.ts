import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@marginalia/database';
import { CreateTradeInDto } from './dto/trade-in.dto';

@Injectable()
export class TradeInService {
  async create(userId: string, dto: CreateTradeInDto) {
    const book = await prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');

    return prisma.tradeIn.create({
      data: {
        userId,
        bookId: dto.bookId,
        condition: dto.condition,
      },
    });
  }

  async findAll(query: { page?: number; limit?: number; status?: string }) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      prisma.tradeIn.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true } },
          book: { select: { id: true, title: true, author: true } },
        },
      }),
      prisma.tradeIn.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findMine(userId: string) {
    return prisma.tradeIn.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { book: true },
    });
  }

  async review(id: string, tradeValue: number, status: 'ACCEPTED' | 'REJECTED') {
    const trade = await prisma.tradeIn.findUnique({ where: { id } });
    if (!trade) throw new NotFoundException('Trade-in request not found');

    return prisma.tradeIn.update({
      where: { id },
      data: { tradeValue, status },
    });
  }
}
