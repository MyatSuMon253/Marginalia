export class CreateBorrowDto {
  bookId: string;
}

export class ReturnBookDto {
  borrowId: string;
}

export class BorrowQueryDto {
  page?: number;
  limit?: number;
  status?: string;
  userId?: string;
}
