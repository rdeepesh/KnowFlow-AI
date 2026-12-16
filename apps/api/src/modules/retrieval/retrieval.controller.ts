import {
  Body,
  Controller,
  Delete,
  Get,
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
import { ConversationService } from './conversation.service.js';

@Controller('knowledge-bases/:knowledgeBaseId')
export class RetrievalController {
  constructor(
    private readonly retrievalService: RetrievalService,
    private readonly answerService: AnswerService,
    private readonly conversationService: ConversationService,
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

  @Get('conversations')
  findConversations(
    @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.conversationService.findAll(knowledgeBaseId, userId);
  }

  @Delete('conversations/:conversationId')
  removeConversation(
    @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.conversationService.remove(
      knowledgeBaseId,
      conversationId,
      userId,
    );
  }

  @Get('conversations/:conversationId')
  findConversationMessages(
    @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.conversationService.findMessages(
      knowledgeBaseId,
      conversationId,
      userId,
    );
  }
}
