import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@marginalia/database';
import { CreateBookRequestDto } from './dto/book-requests.dto';

@Injectable()
export class BookRequestsService {
  async create(userId: string, dto: CreateBookRequestDto) {
    return prisma.bookRequest.create({
      data: { userId, ...dto },
    });
  }

  async findAll(query: { page?: number; limit?: number; isFulfilled?: string }) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.isFulfilled !== undefined) where.isFulfilled = query.isFulfilled === 'true';

    const [data, total] = await Promise.all([
      prisma.bookRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, name: true } } },
      }),
      prisma.bookRequest.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findMine(userId: string) {
    return prisma.bookRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async fulfill(id: string) {
    const request = await prisma.bookRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Request not found');

    return prisma.bookRequest.update({
      where: { id },
      data: { isFulfilled: true, fulfilledAt: new Date() },
    });
  }
}
