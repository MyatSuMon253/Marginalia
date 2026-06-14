import { Injectable } from '@nestjs/common';
import { prisma } from '@marginalia/database';

@Injectable()
export class RecommendationsService {
  async getSuggestionsByCategory(category: string, limit = 6) {
    return prisma.book.findMany({
      where: { category, isForSale: true },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSimilarBooks(bookId: string, limit = 4) {
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) return [];

    return prisma.book.findMany({
      where: {
        OR: [
          { category: book.category, id: { not: bookId } },
          { author: book.author, id: { not: bookId } },
        ],
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getPopularBooks(limit = 6) {
    return prisma.book.findMany({
      take: limit,
      orderBy: { borrows: { _count: 'desc' } },
    });
  }

  async createPeerSuggestion(userId: string, suggestedUserId: string, bookId: string, note?: string) {
    return prisma.suggestion.create({
      data: {
        userId,
        suggestedUserId,
        bookId,
        content: note || '',
      },
    });
  }

  async getBeginnerRecommendations() {
    return prisma.book.findMany({
      where: { isForBorrow: true },
      take: 10,
      include: {
        _count: { select: { reviews: true } },
      },
    });
  }
}
