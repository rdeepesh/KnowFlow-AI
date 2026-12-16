import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class ConversationService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(knowledgeBaseId: string, userId: string) {
    const knowledgeBase = await this.prisma.knowledgeBase.findFirst({
      where: { id: knowledgeBaseId, userId },
      select: { id: true },
    });

    if (!knowledgeBase) {
      throw new NotFoundException('Knowledge base not found');
    }

    return this.prisma.conversation.findMany({
      where: { knowledgeBaseId, userId },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { messages: true } },
      },
    });
  }

  async findMessages(
    knowledgeBaseId: string,
    conversationId: string,
    userId: string,
  ) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, knowledgeBaseId, userId },
      select: { id: true },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    return this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        role: true,
        content: true,
        sources: true,
        createdAt: true,
      },
    });
  }

  async remove(
    knowledgeBaseId: string,
    conversationId: string,
    userId: string,
  ) {
    const result = await this.prisma.conversation.deleteMany({
      where: { id: conversationId, knowledgeBaseId, userId },
    });

    if (result.count === 0) {
      throw new NotFoundException('Conversation not found');
    }

    return { id: conversationId, deleted: true };
  }

}
