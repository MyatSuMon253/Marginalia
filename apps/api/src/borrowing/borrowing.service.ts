import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { prisma } from '@marginalia/database';
import { CreateBorrowDto, BorrowQueryDto } from './dto/borrowing.dto';

@Injectable()
export class BorrowingService {
  private readonly logger = new Logger(BorrowingService.name);

  async borrow(userId: string, dto: CreateBorrowDto) {
    const book = await prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');
    if (!book.isForBorrow) throw new BadRequestException('This book is not available for borrowing');
    if (book.availableCopies <= 0) throw new BadRequestException('No copies available');

    // Check if user already has this book borrowed
    const activeBorrow = await prisma.borrow.findFirst({
      where: { userId, bookId: dto.bookId, status: 'BORROWED' },
    });
    if (activeBorrow) throw new BadRequestException('You already have this book borrowed');

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (book.borrowDuration || 14));

    const [borrow] = await prisma.$transaction([
      prisma.borrow.create({
        data: {
          userId,
          bookId: dto.bookId,
          dueDate,
        },
      }),
      prisma.book.update({
        where: { id: dto.bookId },
        data: { availableCopies: { decrement: 1 } },
      }),
    ]);

    return borrow;
  }

  async returnBook(borrowId: string) {
    const borrow = await prisma.borrow.findUnique({ where: { id: borrowId } });
    if (!borrow) throw new NotFoundException('Borrow record not found');
    if (borrow.status !== 'BORROWED' && borrow.status !== 'OVERDUE') {
      throw new BadRequestException('Book already returned');
    }

    const now = new Date();
    let overdueDays = 0;
    let overdueFine = 0;

    if (now > borrow.dueDate) {
      overdueDays = Math.ceil((now.getTime() - borrow.dueDate.getTime()) / (1000 * 60 * 60 * 24));
      overdueFine = parseFloat((overdueDays * 0.5).toFixed(2)); // $0.50 per day
    }

    const [updatedBorrow] = await prisma.$transaction([
      prisma.borrow.update({
        where: { id: borrowId },
        data: {
          returnedAt: now,
          status: 'RETURNED',
          overdueDays,
          overdueFine,
        },
      }),
      prisma.book.update({
        where: { id: borrow.bookId },
        data: { availableCopies: { increment: 1 } },
      }),
    ]);

    return updatedBorrow;
  }

  async findAll(query: BorrowQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.userId) where.userId = query.userId;

    const [data, total] = await Promise.all([
      prisma.borrow.findMany({
        where,
        skip,
        take: limit,
        orderBy: { borrowedAt: 'desc' },
        include: {
          book: { select: { id: true, title: true, author: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.borrow.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findMyBorrows(userId: string, query: BorrowQueryDto) {
    return this.findAll({ ...query, userId });
  }

  // Overdue detection — checks all active borrows past their due date
  async markOverdueBorrows() {
    const now = new Date();
    const overdueBorrows = await prisma.borrow.findMany({
      where: {
        status: 'BORROWED',
        dueDate: { lt: now },
      },
      include: {
        user: true,
        book: true,
      },
    });

    for (const borrow of overdueBorrows) {
      const daysOverdue = Math.ceil((now.getTime() - borrow.dueDate.getTime()) / (1000 * 60 * 60 * 24));
      await prisma.borrow.update({
        where: { id: borrow.id },
        data: {
          status: 'OVERDUE',
          overdueDays: daysOverdue,
          overdueFine: parseFloat((daysOverdue * 0.5).toFixed(2)),
        },
      });
    }

    return overdueBorrows;
  }

  // Find borrows due within 2 days for reminder
  async findBorrowsDueSoon() {
    const now = new Date();
    const inTwoDays = new Date();
    inTwoDays.setDate(now.getDate() + 2);

    return prisma.borrow.findMany({
      where: {
        status: 'BORROWED',
        dueDate: { gte: now, lte: inTwoDays },
        returnedAt: null,
      },
      include: {
        user: true,
        book: true,
      },
    });
  }

  // Find borrows overdue by 7+ days for penalty reminder
  async findLongOverdueBorrows() {
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);

    return prisma.borrow.findMany({
      where: {
        status: 'OVERDUE',
        dueDate: { lt: sevenDaysAgo },
        returnedAt: null,
      },
      include: {
        user: true,
        book: true,
      },
    });
  }

  async countActiveBorrowsByUser(userId: string) {
    return prisma.borrow.count({
      where: { userId, status: { in: ['BORROWED', 'OVERDUE'] } },
    });
  }
}
