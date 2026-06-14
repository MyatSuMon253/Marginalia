import { Controller, Get } from '@nestjs/common';
import { AudioService } from './audio.service';

@Controller('audio')
export class AudioController {
  constructor(private readonly audioService: AudioService) {}

  @Get('summaries')
  async summaries() {
    return this.audioService.getSummaries();
  }

  @Get('youtube')
  async youtube() {
    return this.audioService.getYouTubeLinks();
  }
}
