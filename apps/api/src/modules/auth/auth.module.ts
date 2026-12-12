import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { SessionAuth } from './session-auth.provider.js';
import { PrismaAuthenticationStore } from './prisma-authentication.store.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionAuth, PrismaAuthenticationStore]
})
export class AuthModule {}
