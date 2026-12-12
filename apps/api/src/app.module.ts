import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { KnowledgeBasesModule } from './modules/knowledge-bases/knowledge-bases.module.js';
import { DocumentsModule } from './modules/documents/documents.module.js';
import { IngestionModule } from './modules/ingestion/ingestion.module.js';
import { RetrievalModule } from './modules/retrieval/retrieval.module.js';

@Module({
  imports: [
    AuthenticationModule.forRoot({
      session: {
        trustedOrigins: ['http://localhost:5173'],
      },
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    KnowledgeBasesModule,
    DocumentsModule,
    IngestionModule,
    RetrievalModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
