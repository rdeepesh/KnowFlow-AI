import { Module } from '@nestjs/common';
import { IngestionController } from './ingestion.controller.js';
import { IngestionService } from './ingestion.service.js';
import { GeminiEmbeddingService } from './gemini-embedding.service.js';

@Module({
  controllers: [IngestionController],
  providers: [IngestionService, GeminiEmbeddingService],
  exports: [GeminiEmbeddingService],
})
export class IngestionModule {}
