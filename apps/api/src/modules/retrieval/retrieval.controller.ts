import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { RetrievalService } from './retrieval.service.js';
import { CurrentUser } from '@nestjs/authentication';
import { type SearchDto, searchSchema } from './dto/search.schema.js';
import { AnswerService } from './answer.service.js';
import { type AskDto, askSchema } from './dto/ask.schema.js';

@Controller('knowledge-bases/:knowledgeBaseId')
export class RetrievalController {
  constructor(
    private readonly retrievalService: RetrievalService,
    private readonly answerService: AnswerService,
  ) {}

  @Post('search')
  @HttpCode(HttpStatus.OK)
  search(
    @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
    @CurrentUser('id') userId: string,
    @Body({ schema: searchSchema }) dto: SearchDto,
  ) {
    return this.retrievalService.search(knowledgeBaseId, userId, dto);
  }

  @Post('ask')
  @HttpCode(HttpStatus.OK)
  ask(
    @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
    @CurrentUser('id') userId: string,
    @Body({ schema: askSchema }) dto: AskDto,
  ) {
    return this.answerService.answer(knowledgeBaseId, userId, dto);
  }
}
