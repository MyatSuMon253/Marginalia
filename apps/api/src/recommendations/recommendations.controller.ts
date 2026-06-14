import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { RecommendationsService } from './recommendations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('recommendations')
export class RecommendationsController {
  constructor(private readonly recommendationsService: RecommendationsService) {}

  @Get('category/:category')
  async byCategory(@Param('category') category: string) {
    return this.recommendationsService.getSuggestionsByCategory(category);
  }

  @Get('similar/:bookId')
  async similar(@Param('bookId') bookId: string) {
    return this.recommendationsService.getSimilarBooks(bookId);
  }

  @Get('popular')
  async popular() {
    return this.recommendationsService.getPopularBooks();
  }

  @Get('beginners')
  async forBeginners() {
    return this.recommendationsService.getBeginnerRecommendations();
  }

  @Post('suggest')
  @UseGuards(JwtAuthGuard)
  async suggest(
    @CurrentUser('sub') userId: string,
    @Body() body: { suggestedUserId: string; bookId: string; note?: string },
  ) {
    return this.recommendationsService.createPeerSuggestion(userId, body.suggestedUserId, body.bookId, body.note);
  }
}
