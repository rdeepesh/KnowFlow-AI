import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, extname, resolve } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service.js';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.txt', '.md']);

const MIME_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
};

@Injectable()
export class DocumentsService {
  private readonly uploadDirectory = resolve(
    process.env.UPLOAD_DIR ?? 'storage/uploads',
  );

  constructor(private readonly prisma: PrismaService) {}

  async findAll(knowledgeBaseId: string, userId: string) {
    const knowledgeBase = await this.prisma.knowledgeBase.findFirst({
      where: {
        id: knowledgeBaseId,
        userId,
      },
      select: {
        id: true,
      },
    });

    if (!knowledgeBase) {
      throw new NotFoundException('Knowledge base not found');
    }

    return this.prisma.document.findMany({
      where: {
        knowledgeBaseId,
        // userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        knowledgeBaseId: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        status: true,
        errorMessage: true,
        createdAt: true,
      },
    });
  }

  async upload(
    knowledgeBaseId: string,
    userId: string,
    file?: Express.Multer.File,
  ) {
    if (!file?.buffer?.length) {
      throw new BadRequestException('A file is required');
    }

    const knowledgeBase = await this.prisma.knowledgeBase.findFirst({
      where: {
        id: knowledgeBaseId,
        userId,
      },
      select: {
        id: true,
      },
    });

    if (!knowledgeBase) {
      throw new NotFoundException('Knowledge base not found');
    }

    const extension = extname(file.originalname).toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(extension)) {
      throw new BadRequestException(
        'Only PDF, TXT, and Markdown files are allowed',
      );
    }

    this.validateFileContent(extension, file.buffer);

    const originalName = basename(file.originalname.replaceAll('\\', '/'))
      .trim()
      .slice(0, 255);

    if (!originalName) {
      throw new BadRequestException('Invalid file name');
    }

    const storageKey = `${randomUUID()}${extension}`;
    const absolutePath = resolve(this.uploadDirectory, storageKey);

    await mkdir(this.uploadDirectory, { recursive: true });
    await writeFile(absolutePath, file.buffer, { flag: 'wx' });

    try {
      return await this.prisma.document.create({
        data: {
          knowledgeBaseId,
          originalName,
          mimeType: MIME_TYPES[extension],
          sizeBytes: file.size,
          storageKey,
          status: 'UPLOADED',
        },
        select: {
          id: true,
          knowledgeBaseId: true,
          originalName: true,
          mimeType: true,
          sizeBytes: true,
          status: true,
          createdAt: true,
        },
      });
    } catch (error) {
      await unlink(absolutePath).catch(() => undefined);
      throw error;
    }
  }

  private validateFileContent(extension: string, buffer: Buffer): void {
    if (extension === '.pdf') {
      const header = buffer.subarray(0, 1024);

      if (!header.includes(Buffer.from('%PDF-'))) {
        throw new BadRequestException('The uploaded file is not a valid PDF');
      }

      return;
    }

    if (buffer.includes(0)) {
      throw new BadRequestException('The uploaded file is not valid text');
    }

    try {
      new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      throw new BadRequestException('Text files must use UTF-8 encoding');
    }
  }

  async remove(knowledgeBaseId: string, documentId: string, userId: string) {
    const knowledgeBase = await this.prisma.knowledgeBase.findFirst({
      where: { id: knowledgeBaseId, userId },
      select: { id: true },
    });

    if (!knowledgeBase) {
      throw new NotFoundException('Knowledge base not found');
    }

    const document = await this.prisma.document.findFirst({
      where: { id: documentId, knowledgeBaseId },
      select: { id: true, storageKey: true },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    await this.prisma.document.delete({
      where: { id: document.id },
    });

    if (basename(document.storageKey) === document.storageKey) {
      const filePath = resolve(this.uploadDirectory, document.storageKey);
      await unlink(filePath).catch(() => undefined);
    }

    return { id: document.id, deleted: true };
  }
}
