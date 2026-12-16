import { ConfigService } from '@nestjs/config';
import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GeminiEmbeddingService } from '../ingestion/gemini-embedding.service.js';
import { RetrievalService } from './retrieval.service.js';

describe('RetrievalService', () => {
  let prisma: {
    knowledgeBase: {
      findFirst: ReturnType<typeof vi.fn>;
    };
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  let embeddingService: {
    embedQuery: ReturnType<typeof vi.fn>;
  };

  let configService: {
    get: ReturnType<typeof vi.fn>;
  };

  let retrievalService: RetrievalService;

  const searchDto = {
    query: 'What is the upload policy?',
    topK: 5,
  };

  const makeChunk = (id: string, similarity: number) => ({
    id,
    documentId: 'document-1',
    chunkIndex: 0,
    content: `Content for ${id}`,
    documentName: 'policy.md',
    similarity,
  });

  beforeEach(() => {
    prisma = {
      knowledgeBase: {
        findFirst: vi.fn().mockResolvedValue({ id: 'knowledge-base-1' }),
      },
      $queryRaw: vi.fn(),
    };

    embeddingService = {
      embedQuery: vi.fn().mockResolvedValue([0.1, 0.2, 0.3]),
    };

    configService = {
      get: vi.fn().mockReturnValue('0.72'),
    };

    retrievalService = new RetrievalService(
      prisma as unknown as PrismaService,
      embeddingService as unknown as GeminiEmbeddingService,
      configService as unknown as ConfigService,
    );
  });

  it('returns chunks at or above the similarity threshold', async () => {
    const candidates = [
      makeChunk('chunk-high', 0.9),
      makeChunk('chunk-at-threshold', 0.72),
      makeChunk('chunk-below-threshold', 0.719),
    ];

    prisma.$queryRaw.mockResolvedValue(candidates);

    const result = await retrievalService.search(
      'knowledge-base-1',
      'user-1',
      searchDto,
    );

    expect(result.map((chunk) => chunk.id)).toEqual([
      'chunk-high',
      'chunk-at-threshold',
    ]);
  });

  it('embeds the query and passes topK to the database query', async () => {
    prisma.$queryRaw.mockResolvedValue([makeChunk('chunk-1', 0.85)]);

    await retrievalService.search(
      'knowledge-base-1',
      'user-1',
      searchDto,
    );

    expect(embeddingService.embedQuery).toHaveBeenCalledWith(searchDto.query);

    const queryArgs = prisma.$queryRaw.mock.calls[0] as unknown[];

    // Tagged-template arguments: SQL template, embedding, knowledge base ID,
    // embedding for ordering, and the LIMIT value.
    const sqlTemplate = queryArgs[0] as TemplateStringsArray;

    expect(queryArgs[4]).toBe(searchDto.topK);
    expect(sqlTemplate.join(' ')).toContain('ORDER BY');
    expect(sqlTemplate.join(' ')).toContain('LIMIT');
  });

  it('throws NotFoundException when the knowledge base does not belong to the user', async () => {
    prisma.knowledgeBase.findFirst.mockResolvedValue(null);

    await expect(
      retrievalService.search('knowledge-base-1', 'user-1', searchDto),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(embeddingService.embedQuery).not.toHaveBeenCalled();
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });

  it('rejects a similarity threshold outside the range 0 to 1', () => {
    configService.get.mockReturnValue('1.2');

    expect(
      () =>
        new RetrievalService(
          prisma as unknown as PrismaService,
          embeddingService as unknown as GeminiEmbeddingService,
          configService as unknown as ConfigService,
        ),
    ).toThrow('RETRIEVAL_MIN_SIMILARITY must be between 0 and 1');
  });
});