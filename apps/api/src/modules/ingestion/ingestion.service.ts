import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { basename, extname, resolve } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GeminiEmbeddingService } from './gemini-embedding.service.js';

@Injectable()
export class IngestionService {
  private readonly uploadDirectory = resolve(
    process.env.UPLOAD_DIR ?? 'storage/uploads',
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly embeddingService: GeminiEmbeddingService,
  ) {}

  async ingest(knowledgeBaseId: string, documentId: string, userId: string) {
    // find document with knowledgeBaseId, documentId and userId
    const document = await this.prisma.document.findFirst({
      where: {
        id: documentId,
        knowledgeBaseId,
        knowledgeBase: {
          is: { userId },
        },
      },
      select: {
        id: true,
        status: true,
        storageKey: true,
        originalName: true,
      },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    // Mark "PROCESSING" status of the document
    const claim = await this.prisma.document.updateMany({
      where: {
        id: documentId,
        knowledgeBaseId,
        status: {
          in: ['UPLOADED', 'FAILED', 'CHUNKED'],
        },
      },
      data: {
        status: 'PROCESSING',
      },
    });

    if (claim.count === 0) {
      throw new ConflictException(
        'Document is already processing or cannot be processed in its current state',
      );
    }

    try {
      if (basename(document.storageKey) !== document.storageKey) {
        throw new BadRequestException('Invalid document storage key');
      }

      const extension = extname(document.storageKey).toLowerCase();

      if (extension !== '.txt' && extension !== '.md') {
        throw new BadRequestException(
          'Only TXT and Markdown processing is supported currently',
        );
      }

      const filePath = resolve(this.uploadDirectory, document.storageKey);
      const fileBuffer = await readFile(filePath);
      const extractedText = new TextDecoder('utf-8', { fatal: true })
        .decode(fileBuffer)
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      if (!extractedText) {
        throw new BadRequestException('The document contains no text');
      }

      // split into chunks of "800" chunksize
      const chunks = splitIntoChunks(extractedText);

      // now create prisma transaction until chunking is going
      await this.prisma.$transaction(async (tx) => {
        // first delete the chunks of same documentId
        await tx.documentChunk.deleteMany({
          where: { documentId },
        });

        // storing chunks in "document_chunk"
        await tx.documentChunk.createMany({
          data: chunks.map((content, chunkIndex) => ({
            documentId,
            chunkIndex,
            content,
          })),
        });

        // mark 'CHUNKED' status of the current document
        await tx.document.update({
          where: { id: documentId },
          data: {
            status: 'CHUNKED',
            errorMessage: null,
          },
        });
      });

      const savedChunks = await this.prisma.documentChunk.findMany({
        where: { documentId },
        orderBy: { chunkIndex: 'asc' },
        select: {
          id: true,
          content: true,
        },
      });

      for (const chunk of savedChunks) {
        const embedding = await this.embeddingService.embedDocumentChunk(
          document.originalName,
          chunk.content,
        );

        const vectorLiteral = `[${embedding.join(',')}]`;

        await this.prisma.$executeRaw`
    UPDATE "document_chunks"
    SET "embedding" = ${vectorLiteral}::vector
    WHERE "id" = ${chunk.id}
      AND "document_id" = ${documentId}
  `;
      }

      await this.prisma.document.update({
        where: { id: documentId },
        data: {
          status: 'READY',
          errorMessage: null,
        },
      });

      return {
        documentId,
        status: 'READY',
        chunkCount: savedChunks.length,
      };
    } catch (error) {
      await this.prisma.document
        .updateMany({
          where: {
            id: documentId,
            knowledgeBaseId,
            status: {
                in: ['PROCESSING', 'CHUNKED']
            },
          },
          data: {
            status: 'FAILED',
            errorMessage: 'Document text extraction or chunking failed',
          },
        })
        .catch(() => undefined);

      throw error;
    }
  }
}

function splitIntoChunks(
  text: string,
  chunkSize = 240,
  overlap = 40,
): string[] {
  const sections = text
    .split(/(?=^#{1,6}\s)/m)
    .map((section) => section.trim())
    .filter(Boolean);

  const chunks: string[] = [];

  for (const section of sections) {
    const words = section.split(/\s+/).filter(Boolean);

    for (let start = 0; start < words.length; ) {
      const end = Math.min(start + chunkSize, words.length);
      chunks.push(words.slice(start, end).join(" "));

      if (end === words.length) break;
      start = end - overlap;
    }
  }

  return chunks;
}
