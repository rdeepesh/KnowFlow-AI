import { Module } from '@nestjs/common';
import { RetrievalController } from './retrieval.controller.js';
import { RetrievalService } from './retrieval.service.js';
import { IngestionModule } from '../ingestion/ingestion.module.js';
import { AnswerService } from './answer.service.js';
import { ConversationService } from './conversation.service.js';

@Module({
  imports: [IngestionModule],
  controllers: [RetrievalController],
  providers: [RetrievalService, AnswerService, ConversationService],
})
export class RetrievalModule {}
