import { Injectable } from '@nestjs/common';
import { prisma } from '@marginalia/database';

@Injectable()
export class AudioService {
  async getSummaries() {
    return prisma.book.findMany({
      where: { category: { in: ['Non-Fiction', 'Self-Help', 'Business', 'Science', 'History'] } },
      select: {
        id: true,
        title: true,
        author: true,
        description: true,
        coverImageUrl: true,
      },
      take: 20,
    });
  }

  async getYouTubeLinks() {
    return prisma.book.findMany({
      where: { isForBorrow: true },
      select: {
        id: true,
        title: true,
        author: true,
        category: true,
      },
      take: 20,
    });
  }
}
