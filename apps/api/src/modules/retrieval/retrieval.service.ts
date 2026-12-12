import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GeminiEmbeddingService } from '../ingestion/gemini-embedding.service.js';
import type { SearchDto } from './dto/search.schema.js';
import { ConfigService } from '@nestjs/config';

type RetrievedChunk = {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  documentName: string;
  similarity: number;
};

@Injectable()
export class RetrievalService {
  private readonly minSimilarity: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly embeddingService: GeminiEmbeddingService,
    configService: ConfigService,
  ) {
    const threshold = Number(
      configService.get<string>('RETRIEVAL_MIN_SIMILARITY') ?? '0.65',
    );

    if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
      throw new Error('RETRIEVAL_MIN_SIMILARITY must be between 0 and 1');
    }

    this.minSimilarity = threshold;
  }

  async search(
    knowledgeBaseId: string,
    userId: string,
    dto: SearchDto,
  ): Promise<RetrievedChunk[]> {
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

    const queryEmbedding = await this.embeddingService.embedQuery(dto.query);
    const vectorLiteral = `[${queryEmbedding.join(',')}]`;

    const candidates = await this.prisma.$queryRaw<RetrievedChunk[]>`
      SELECT
        c.id,
        c.document_id AS "documentId",
        c.chunk_index AS "chunkIndex",
        c.content,
        d.original_name AS "documentName",
        1 - (c.embedding <=> ${vectorLiteral}::vector) AS similarity
      FROM document_chunks c
      JOIN documents d ON d.id = c.document_id
      WHERE d.knowledge_base_id = ${knowledgeBaseId}
        AND d.status = 'READY'
        AND c.embedding IS NOT NULL
      ORDER BY c.embedding <=> ${vectorLiteral}::vector
      LIMIT ${dto.topK}
    `;

    return candidates.filter(
      (chunks) => chunks.similarity >= this.minSimilarity,
    );
  }
}
