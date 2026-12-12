import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { AnswerService } from '../src/modules/retrieval/answer.service.js';

describe('Ask endpoint (e2e)', () => {
  let app: INestApplication<App>;
  let email: string;

  const answerServiceMock = {
    answer: vi.fn(),
  };

  const knowledgeBaseId = '84f7ed8e-53c1-4dd7-b8ea-67a46bb6c42b';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(AnswerService)
      .useValue(answerServiceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  beforeEach(() => {
    email = `ask-test-${crypto.randomUUID()}@example.com`;

    vi.clearAllMocks();

    answerServiceMock.answer.mockResolvedValue({
      answer: 'The document discusses financial literacy [S1].',
      sources: [
        {
          source: 'S1',
          documentId: 'document-1',
          documentName: 'sample.txt',
          chunkIndex: 0,
          similarity: 0.82,
        },
      ],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns an answer to an authenticated user', async () => {
    const registerResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email,
        password: 'StrongPass123!',
        displayName: 'Ask Test',
      })
      .expect(201);

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email,
        password: 'StrongPass123!',
      })
      .expect(200);

    const setCookie = loginResponse.headers['set-cookie']?.[0];
    expect(setCookie).toBeDefined();

    const sessionCookie = setCookie!.split(';')[0];

    const response = await request(app.getHttpServer())
      .post(`/knowledge-bases/${knowledgeBaseId}/ask`)
      .set('Cookie', sessionCookie)
      .send({
        query: 'What does the document discuss?',
        topK: 5,
      })
      .expect(200);

    expect(response.body).toMatchObject({
      answer: 'The document discusses financial literacy [S1].',
      sources: [
        {
          source: 'S1',
          documentId: 'document-1',
          documentName: 'sample.txt',
          chunkIndex: 0,
          similarity: 0.82,
        },
      ],
    });

    expect(answerServiceMock.answer).toHaveBeenCalledWith(
      knowledgeBaseId,
      registerResponse.body.id,
      {
        query: 'What does the document discuss?',
        topK: 5,
      },
    );
  });

  it('rejects an unauthenticated request', async () => {
    await request(app.getHttpServer())
      .post(`/knowledge-bases/${knowledgeBaseId}/ask`)
      .send({
        query: 'What does the document discuss?',
        topK: 5,
      })
      .expect(401);

    expect(answerServiceMock.answer).not.toHaveBeenCalled();
  });
});