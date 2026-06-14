export class CreateBookDto {
  title: string;
  author: string;
  isbn?: string;
  category: string;
  subCategory?: string;
  description?: string;
  coverImageUrl?: string;
  pageCount?: number;
  publishedYear?: number;
  isForSale?: boolean;
  salePrice?: number;
  isForBorrow?: boolean;
  borrowDuration?: number;
  totalCopies?: number;
}

export class UpdateBookDto {
  title?: string;
  author?: string;
  isbn?: string;
  category?: string;
  subCategory?: string;
  description?: string;
  coverImageUrl?: string;
  pageCount?: number;
  publishedYear?: number;
  isForSale?: boolean;
  salePrice?: number;
  isForBorrow?: boolean;
  borrowDuration?: number;
  totalCopies?: number;
}

export class BookQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  author?: string;
  isForSale?: string;
  isForBorrow?: string;
}
