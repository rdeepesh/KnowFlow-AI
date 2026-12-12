import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  type CreateKnowledgeBasesDto,
  createKnowledgeBasesSchema,
  type UpdateKnowledgeBasesDto,
  updateKnowledgeBasesSchema,
} from './dto/create-knowledge-base.schema.js';
import { KnowledgeBasesService } from './knowledge-bases.service.js';
import { CurrentUser } from '@nestjs/authentication';

@Controller('knowledge-bases')
export class KnowledgeBasesController {
  constructor(private readonly knowledgeBasesService: KnowledgeBasesService) {}

  @Post()
  create(
    @CurrentUser('id') userId: string,
    @Body({ schema: createKnowledgeBasesSchema }) dto: CreateKnowledgeBasesDto,
  ) {
    return this.knowledgeBasesService.create(userId, dto);
  }

  @Get()
  findAll(@CurrentUser('id') userId: string) {
    return this.knowledgeBasesService.findAll(userId);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.knowledgeBasesService.findOne(id, userId);
  }

  @Patch(':id')
  updateOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @Body({ schema: updateKnowledgeBasesSchema }) dto: UpdateKnowledgeBasesDto,
  ) {
    return this.knowledgeBasesService.updateOne(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.knowledgeBasesService.remove(id, userId);
  }

}
