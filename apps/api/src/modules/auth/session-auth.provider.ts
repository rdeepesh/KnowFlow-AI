import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AuthenticatedUser } from './authenticated-user.js';

@Injectable()
export class SessionAuth extends SessionCookieProvider<AuthenticatedUser> {
  constructor(
    private readonly prisma: PrismaService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  validate(session: SessionRecord) {
    return this.prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        displayName: true,
      },
    });
  }
}