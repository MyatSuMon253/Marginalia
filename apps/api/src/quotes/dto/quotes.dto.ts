export class CreateQuoteDto {
  bookId: string;
  content: string;
  pageNo?: number;
}

export class QuoteQueryDto {
  page?: number;
  limit?: number;
  bookId?: string;
}
