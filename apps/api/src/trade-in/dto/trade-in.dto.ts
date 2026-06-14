export class CreateTradeInDto {
  bookId: string;
  condition: string; // LIKE_NEW, GOOD, FAIR
}

export class ReviewTradeInDto {
  tradeValue: number;
  status: 'ACCEPTED' | 'REJECTED';
}
