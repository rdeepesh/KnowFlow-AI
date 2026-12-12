import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '@nestjs/authentication';
import { DocumentsService } from './documents.service.js';
import type { Express } from 'express';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

@Controller('knowledge-bases/:knowledgeBaseId/documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
      },
    }),
  )
  upload(
    @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
    @CurrentUser('id') userId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.documentsService.upload(knowledgeBaseId, userId, file);
  }

  @Get()
  findAll(
    @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.documentsService.findAll(knowledgeBaseId, userId);
  }

  @Delete(':documentId')
remove(
  @Param('knowledgeBaseId', ParseUUIDPipe) knowledgeBaseId: string,
  @Param('documentId', ParseUUIDPipe) documentId: string,
  @CurrentUser('id') userId: string,
) {
  return this.documentsService.remove(knowledgeBaseId, documentId, userId);
}
}
