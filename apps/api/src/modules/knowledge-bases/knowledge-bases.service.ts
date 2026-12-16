import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { unlink } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  CreateKnowledgeBasesDto,
  UpdateKnowledgeBasesDto,
} from './dto/create-knowledge-base.schema.js';

@Injectable()
export class KnowledgeBasesService {
  private readonly uploadDirectory = resolve(
    process.env.UPLOAD_DIR ?? 'storage/uploads',
  );

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateKnowledgeBasesDto) {
    try {
      return await this.prisma.knowledgeBase.create({
        data: {
          userId,
          name: dto.name,
          description: dto.description,
        },
        select: {
          id: true,
          name: true,
          description: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A knowledge base with this name already exists',
        );
      }

      throw error;
    }
  }

  async findAll(userId: string) {
    return this.prisma.knowledgeBase.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { documents: true, conversations: true } },
      },
    });
  }

  async findOne(id: string, userId: string) {
    let record = await this.prisma.knowledgeBase.findFirst({
      where: { id, userId },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { documents: true, conversations: true } },
      },
    });

    if (!record) {
      throw new NotFoundException('Knowledge base not found');
    }
    return record;
  }

  async updateOne(id: string, userId: string, dto: UpdateKnowledgeBasesDto) {
    try {
      return await this.prisma.knowledgeBase.update({
        where: { id, userId },
        data: {
          ...(dto.name !== undefined && { name: dto.name }),
          ...(dto.description !== undefined && {
            description: dto.description,
          }),
        },
        select: {
          id: true,
          name: true,
          description: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { documents: true, conversations: true } },
        },
      });
    } catch (error) {
      if (hasPrismaErrorCode(error, 'P2025')) {
        throw new NotFoundException('Knowledge base not found');
      }

      if (hasPrismaErrorCode(error, 'P2002')) {
        throw new ConflictException(
          'A knowledge base with this name already exists',
        );
      }

      throw error;
    }
  }

  async remove(id: string, userId: string): Promise<void> {
    const knowledgeBase = await this.prisma.knowledgeBase.findFirst({
      where: { id, userId },
      select: {
        id: true,
        documents: { select: { storageKey: true } },
      },
    });

    if (!knowledgeBase) {
      throw new NotFoundException('Knowledge base not found');
    }

    const result = await this.prisma.knowledgeBase.deleteMany({
      where: { id, userId },
    });

    if (result.count === 0) {
      throw new NotFoundException('Knowledge base not found');
    }

    await Promise.all(
      knowledgeBase.documents.map(async ({ storageKey }) => {
        if (basename(storageKey) !== storageKey) return;
        await unlink(resolve(this.uploadDirectory, storageKey)).catch(
          () => undefined,
        );
      }),
    );
  }
}

function hasPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}
