import { Module } from '@nestjs/common';
import { RetrievalController } from './retrieval.controller.js';
import { RetrievalService } from './retrieval.service.js';
import { IngestionModule } from '../ingestion/ingestion.module.js';
import { AnswerService } from './answer.service.js';

@Module({
  imports: [IngestionModule],
  controllers: [RetrievalController],
  providers: [RetrievalService, AnswerService],
})
export class RetrievalModule {}
