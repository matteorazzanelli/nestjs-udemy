import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { IsPublic } from './users/decorators/public.decorators';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @IsPublic()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/health')
  check() {
    return true;
  }
}
