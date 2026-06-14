import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { PointsService } from './points.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('points')
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyPoints(@CurrentUser('sub') userId: string) {
    return this.pointsService.getUserPoints(userId);
  }

  @Get('leaderboard')
  async leaderboard() {
    return this.pointsService.getPointsLeaderboard();
  }

  @Get('discount-tier')
  @UseGuards(JwtAuthGuard)
  async getDiscountTier(@CurrentUser('sub') userId: string) {
    return this.pointsService.getDiscountTier(userId);
  }
}
