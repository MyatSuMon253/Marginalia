import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@marginalia/database';
import { CreateQuoteDto, QuoteQueryDto } from './dto/quotes.dto';

@Injectable()
export class QuotesService {
  async create(dto: CreateQuoteDto, addedBy: string) {
    const book = await prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');

    return prisma.quote.create({
      data: {
        bookId: dto.bookId,
        content: dto.content,
        pageNo: dto.pageNo,
        addedBy,
      },
    });
  }

  async findAll(query: QuoteQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.bookId) where.bookId = query.bookId;

    const [data, total] = await Promise.all([
      prisma.quote.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          book: { select: { id: true, title: true, author: true } },
        },
      }),
      prisma.quote.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getRandom() {
    const count = await prisma.quote.count();
    if (count === 0) return null;

    const skip = Math.floor(Math.random() * count);
    const [quote] = await prisma.quote.findMany({
      skip,
      take: 1,
      include: {
        book: { select: { id: true, title: true, author: true } },
      },
    });

    return quote;
  }

  async findByBook(bookId: string) {
    return prisma.quote.findMany({
      where: { bookId },
      include: {
        book: { select: { id: true, title: true, author: true } },
      },
    });
  }

  async remove(id: string) {
    return prisma.quote.delete({ where: { id } });
  }
}
