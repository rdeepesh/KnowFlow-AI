import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GeminiEmbeddingService } from './gemini-embedding.service.js';
import { IngestionService } from './ingestion.service.js';

vi.mock('node:fs/promises', () => ({
  readFile: vi.fn(),
}));

describe('IngestionService', () => {
  const transactionClient = {
    documentChunk: {
      deleteMany: vi.fn(),
      createMany: vi.fn(),
    },
    document: {
      update: vi.fn(),
    },
  };

  const prisma = {
    document: {
      findFirst: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
    },
    documentChunk: {
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
    $executeRaw: vi.fn(),
  };

  const embeddingService = {
    embedDocumentChunk: vi.fn(),
  };

  let ingestionService: IngestionService;

  const document = {
    id: 'document-1',
    status: 'UPLOADED',
    storageKey: 'policy.md',
    originalName: 'policy.md',
  };

  beforeEach(() => {
    vi.clearAllMocks();

    prisma.document.findFirst.mockResolvedValue(document);
    prisma.document.updateMany.mockResolvedValue({ count: 1 });
    prisma.document.update.mockResolvedValue({});
    prisma.documentChunk.findMany.mockResolvedValue([
      {
        id: 'chunk-1',
        content: 'Current policy allows one file per upload operation.',
      },
    ]);

    prisma.$transaction.mockImplementation(
      async (callback: (tx: typeof transactionClient) => Promise<unknown>) =>
        callback(transactionClient),
    );

    vi.mocked(readFile).mockResolvedValue(
      Buffer.from('Current policy allows one file per upload operation.'),
    );
    embeddingService.embedDocumentChunk.mockResolvedValue([0.1, 0.2, 0.3]);

    ingestionService = new IngestionService(
      prisma as unknown as PrismaService,
      embeddingService as unknown as GeminiEmbeddingService,
    );
  });

  it('chunks the document, creates embeddings, and marks it READY', async () => {
    const result = await ingestionService.ingest(
      'knowledge-base-1',
      'document-1',
      'user-1',
    );

    expect(result).toEqual({
      documentId: 'document-1',
      status: 'READY',
      chunkCount: 1,
    });

    expect(vi.mocked(readFile)).toHaveBeenCalledOnce();
    expect(transactionClient.documentChunk.deleteMany).toHaveBeenCalledWith({
      where: { documentId: 'document-1' },
    });
    expect(transactionClient.documentChunk.createMany).toHaveBeenCalledWith({
      data: [
        {
          documentId: 'document-1',
          chunkIndex: 0,
          content: 'Current policy allows one file per upload operation.',
        },
      ],
    });

    expect(embeddingService.embedDocumentChunk).toHaveBeenCalledWith(
      'policy.md',
      'Current policy allows one file per upload operation.',
    );
    expect(prisma.$executeRaw).toHaveBeenCalledOnce();
    expect(prisma.document.update).toHaveBeenLastCalledWith({
      where: { id: 'document-1' },
      data: {
        status: 'READY',
        errorMessage: null,
      },
    });
  });

  it('splits long documents into 240-word chunks with a 40-word overlap', async () => {
    const words = Array.from({ length: 260 }, (_, index) => `word-${index}`);
    const firstChunk = words.slice(0, 240).join(' ');
    const secondChunk = words.slice(200).join(' ');

    vi.mocked(readFile).mockResolvedValue(Buffer.from(words.join(' ')));
    prisma.documentChunk.findMany.mockResolvedValue([
      { id: 'chunk-1', content: firstChunk },
      { id: 'chunk-2', content: secondChunk },
    ]);

    const result = await ingestionService.ingest(
      'knowledge-base-1',
      'document-1',
      'user-1',
    );

    expect(result.chunkCount).toBe(2);

    const createManyCall = transactionClient.documentChunk.createMany.mock
      .calls[0]?.[0] as {
      data: Array<{ chunkIndex: number; content: string }>;
    };

    expect(createManyCall.data).toHaveLength(2);
    expect(createManyCall.data[0]?.chunkIndex).toBe(0);
    expect(createManyCall.data[0]?.content).toBe(firstChunk);
    expect(createManyCall.data[1]?.chunkIndex).toBe(1);
    expect(createManyCall.data[1]?.content).toBe(secondChunk);

    expect(createManyCall.data[1]?.content.split(' ').slice(0, 40)).toEqual(
      words.slice(200, 240),
    );
    expect(embeddingService.embedDocumentChunk).toHaveBeenCalledTimes(2);
  });

  it('throws NotFoundException when the document does not exist', async () => {
    prisma.document.findFirst.mockResolvedValue(null);

    await expect(
      ingestionService.ingest('knowledge-base-1', 'missing-document', 'user-1'),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.document.updateMany).not.toHaveBeenCalled();
    expect(vi.mocked(readFile)).not.toHaveBeenCalled();
  });

  it('throws ConflictException when the document cannot be claimed', async () => {
    prisma.document.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      ingestionService.ingest('knowledge-base-1', 'document-1', 'user-1'),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(vi.mocked(readFile)).not.toHaveBeenCalled();
  });

  it('rejects unsupported file types and marks the document FAILED', async () => {
    prisma.document.findFirst.mockResolvedValue({
      ...document,
      storageKey: 'policy.pdf',
    });

    await expect(
      ingestionService.ingest('knowledge-base-1', 'document-1', 'user-1'),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.document.updateMany).toHaveBeenCalledTimes(2);
    expect(prisma.document.updateMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'FAILED',
        }),
      }),
    );
    expect(vi.mocked(readFile)).not.toHaveBeenCalled();
  });

  it('rejects an empty document and marks it FAILED', async () => {
    vi.mocked(readFile).mockResolvedValue(Buffer.alloc(0));

    await expect(
      ingestionService.ingest('knowledge-base-1', 'document-1', 'user-1'),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.document.updateMany).toHaveBeenCalledTimes(2);
    expect(prisma.document.updateMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'FAILED' }),
      }),
    );
    expect(embeddingService.embedDocumentChunk).not.toHaveBeenCalled();
  });
  
  it('rejects invalid UTF-8 and marks the document FAILED', async () => {
    vi.mocked(readFile).mockResolvedValue(Buffer.from([0xff, 0xfe, 0xff]));

    await expect(
      ingestionService.ingest('knowledge-base-1', 'document-1', 'user-1'),
    ).rejects.toThrow();

    expect(prisma.document.updateMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'FAILED' }),
      }),
    );
    expect(embeddingService.embedDocumentChunk).not.toHaveBeenCalled();
  });
});
