import { CurrentUser } from '@nestjs/authentication';
import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { IngestionService } from './ingestion.service.js';

@Controller('knowledge-bases/:knowledgeBaseId/documents')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post(':documentId/process')
  @HttpCode(HttpStatus.OK)
  ingest(
    @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
    @Param('documentId', ParseUUIDPipe) documentId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.ingestionService.ingest(knowledgeBaseId, documentId, userId);
  }
}
