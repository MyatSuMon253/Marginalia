export class CreateBookRequestDto {
  title: string;
  author?: string;
  isAudiobook?: boolean;
  note?: string;
}
