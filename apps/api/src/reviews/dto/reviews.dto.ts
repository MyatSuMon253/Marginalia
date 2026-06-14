export class CreateReviewDto {
  bookId: string;
  rating: number; // 1-5
  title?: string;
  content: string;
}

export class ReviewQueryDto {
  page?: number;
  limit?: number;
  bookId?: string;
  status?: string;
  userId?: string;
}
