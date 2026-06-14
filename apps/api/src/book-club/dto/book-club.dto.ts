export class CreateBookClubPickDto {
  bookId: string;
  month: number;
  year: number;
  meetingDate?: string;
  meetingLink?: string;
  description?: string;
}
