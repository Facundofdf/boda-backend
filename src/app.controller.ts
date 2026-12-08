import { Controller, Get } from '@nestjs/common';

@Controller('salud')
export class AppController {
  @Get()
  salud() {
    return { estado: 'ok' };
  }
}