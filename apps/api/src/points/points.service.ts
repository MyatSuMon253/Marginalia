import { Injectable } from '@nestjs/common';
import { prisma } from '@marginalia/database';

@Injectable()
export class PointsService {
  async getUserPoints(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { points: true, totalSpent: true },
    });
    return user;
  }

  async awardPoints(userId: string, points: number, reason: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { points: { increment: points } },
    });
  }

  async getPointsLeaderboard(limit = 10) {
    return prisma.user.findMany({
      orderBy: { points: 'desc' },
      take: limit,
      select: { id: true, name: true, points: true },
    });
  }

  async getDiscountTier(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return { discount: 0, tier: 'Bronze' };

    if (user.points >= 1000) return { discount: 10, tier: 'Gold' };
    if (user.points >= 500) return { discount: 5, tier: 'Silver' };
    return { discount: 0, tier: 'Bronze' };
  }
}
