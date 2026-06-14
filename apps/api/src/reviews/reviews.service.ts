import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { prisma } from '@marginalia/database';
import { CreateReviewDto, ReviewQueryDto } from './dto/reviews.dto';

@Injectable()
export class ReviewsService {
  async create(userId: string, dto: CreateReviewDto) {
    const book = await prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');

    if (dto.rating < 1 || dto.rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    // Check existing review from this user for same book
    const existing = await prisma.review.findFirst({
      where: { userId, bookId: dto.bookId, status: { not: 'REJECTED' } },
    });
    if (existing) {
      throw new BadRequestException('You have already reviewed this book');
    }

    return prisma.review.create({
      data: {
        userId,
        bookId: dto.bookId,
        rating: dto.rating,
        title: dto.title,
        content: dto.content,
      },
    });
  }

  async findAll(query: ReviewQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.bookId) where.bookId = query.bookId;
    if (query.status) where.status = query.status;
    if (query.userId) where.userId = query.userId;

    const [data, total] = await Promise.all([
      prisma.review.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true } },
          book: { select: { id: true, title: true, author: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findApprovedByBook(bookId: string, query: { page?: number; limit?: number }) {
    return this.findAll({ ...query, bookId, status: 'APPROVED' });
  }

  async approve(id: string) {
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');

    return prisma.review.update({
      where: { id },
      data: { status: 'APPROVED', reviewedAt: new Date() },
    });
  }

  async reject(id: string) {
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');

    return prisma.review.update({
      where: { id },
      data: { status: 'REJECTED', reviewedAt: new Date() },
    });
  }

  async getBookRatingStats(bookId: string) {
    const reviews = await prisma.review.findMany({
      where: { bookId, status: 'APPROVED' },
      select: { rating: true },
    });

    if (reviews.length === 0) {
      return { average: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
    }

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;

    for (const r of reviews) {
      sum += r.rating;
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    }

    return {
      average: parseFloat((sum / reviews.length).toFixed(1)),
      total: reviews.length,
      distribution,
    };
  }
}
