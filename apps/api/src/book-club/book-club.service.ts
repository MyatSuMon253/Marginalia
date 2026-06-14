import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@marginalia/database';
import { CreateBookClubPickDto } from './dto/book-club.dto';

@Injectable()
export class BookClubService {
  async create(dto: CreateBookClubPickDto) {
    const book = await prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');

    return prisma.bookClubPick.create({
      data: {
        bookId: dto.bookId,
        month: dto.month,
        year: dto.year,
        meetingDate: dto.meetingDate ? new Date(dto.meetingDate) : undefined,
        meetingLink: dto.meetingLink,
        description: dto.description,
      },
      include: { book: true },
    });
  }

  async getCurrentMonth() {
    const now = new Date();
    const picks = await prisma.bookClubPick.findMany({
      where: { month: now.getMonth() + 1, year: now.getFullYear() },
      include: { book: true },
      orderBy: { meetingDate: 'asc' },
    });
    return picks;
  }

  async getByMonth(month: number, year: number) {
    return prisma.bookClubPick.findMany({
      where: { month, year },
      include: { book: true },
      orderBy: { meetingDate: 'asc' },
    });
  }

  async getUpcoming() {
    const now = new Date();
    return prisma.bookClubPick.findMany({
      where: {
        OR: [
          { meetingDate: { gte: now } },
          { year: now.getFullYear(), month: { gte: now.getMonth() + 1 } },
        ],
      },
      include: { book: true },
      orderBy: [{ year: 'asc' }, { month: 'asc' }],
      take: 6,
    });
  }

  async getRelatedBooks(pickId: string) {
    const pick = await prisma.bookClubPick.findUnique({
      where: { id: pickId },
      include: { book: true },
    });
    if (!pick) throw new NotFoundException('Pick not found');

    return prisma.book.findMany({
      where: {
        OR: [
          { category: pick.book.category, id: { not: pick.bookId } },
          { author: pick.book.author, id: { not: pick.bookId } },
        ],
      },
      take: 5,
    });
  }

  async remove(id: string) {
    return prisma.bookClubPick.delete({ where: { id } });
  }
}
