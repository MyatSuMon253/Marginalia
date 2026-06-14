import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@marginalia/database';
import { CreateBookDto, UpdateBookDto, BookQueryDto } from './dto/books.dto';

@Injectable()
export class BooksService {
  async findAll(query: BookQueryDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 12;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { author: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.category) {
      where.category = query.category;
    }
    if (query.author) {
      where.author = { contains: query.author, mode: 'insensitive' };
    }
    if (query.isForSale !== undefined) {
      where.isForSale = query.isForSale === 'true';
    }
    if (query.isForBorrow !== undefined) {
      where.isForBorrow = query.isForBorrow === 'true';
    }

    const [data, total] = await Promise.all([
      prisma.book.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.book.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        quotes: true,
        _count: {
          select: { reviews: true, borrows: true },
        },
      },
    });
    if (!book) throw new NotFoundException('Book not found');
    return book;
  }

  async create(dto: CreateBookDto, userId: string) {
    return prisma.book.create({
      data: {
        ...dto,
        availableCopies: dto.totalCopies || 1,
      },
    });
  }

  async update(id: string, dto: UpdateBookDto) {
    const book = await prisma.book.findUnique({ where: { id } });
    if (!book) throw new NotFoundException('Book not found');

    return prisma.book.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.totalCopies !== undefined && {
          availableCopies: dto.totalCopies,
        }),
      },
    });
  }

  async remove(id: string) {
    const book = await prisma.book.findUnique({ where: { id } });
    if (!book) throw new NotFoundException('Book not found');

    return prisma.book.delete({ where: { id } });
  }

  // Service method for the public website — returns only books for sale or borrow
  async findPublic(query: BookQueryDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 12;
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [{ isForSale: true }, { isForBorrow: true }],
    };

    if (query.search) {
      where.AND = [
        {
          OR: [
            { title: { contains: query.search, mode: 'insensitive' } },
            { author: { contains: query.search, mode: 'insensitive' } },
          ],
        },
      ];
    }
    if (query.category) {
      where.category = query.category;
    }

    const [data, total] = await Promise.all([
      prisma.book.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.book.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
