import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prismaService: PrismaService,
  ) {}
  
  @Get("health")
  getHealth(): string {
    return this.appService.getHealth();
  }

  @Get("health/db")
  async checkDatabase() {
    await this.prismaService.$queryRaw`SELECT 1`
    return { database: 'connected'};
  }
}
