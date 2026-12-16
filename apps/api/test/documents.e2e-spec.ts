import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import request from 'supertest';
import { randomUUID } from 'node:crypto';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { AppModule } from '../src/app.module.js';
import { DocumentsService } from '../src/modules/documents/documents.service.js';

describe('Documents upload endpoint (e2e)', () => {
  let app: INestApplication<App>;

  const knowledgeBaseId = '84f7ed8e-53c1-4dd7-b8ea-67a46bb6c42b';

  const documentsServiceMock = {
    upload: vi.fn(),
    findAll: vi.fn(),
    remove: vi.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DocumentsService)
      .useValue(documentsServiceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  beforeEach(() => {
    vi.clearAllMocks();

    documentsServiceMock.upload.mockResolvedValue({
      id: 'document-1',
      knowledgeBaseId,
      originalName: 'notes.txt',
      mimeType: 'text/plain',
      sizeBytes: 10,
      status: 'UPLOADED',
      createdAt: new Date('2026-12-16T00:00:00.000Z'),
    });
  });

  afterAll(async () => {
    await app.close();
  });

  async function createSessionCookie() {
    const email = `documents-test-${randomUUID()}@example.com`;
    const password = 'StrongPass123!';

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email,
        password,
        displayName: 'Documents Test',
      })
      .expect(201);

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    const setCookie = loginResponse.headers['set-cookie']?.[0];
    expect(setCookie).toBeDefined();

    return setCookie!.split(';')[0];
  }

  it('accepts one file and forwards it to DocumentsService', async () => {
    const cookie = await createSessionCookie();
    const fileContent = Buffer.from('valid text');

    await request(app.getHttpServer())
      .post(`/knowledge-bases/${knowledgeBaseId}/documents`)
      .set('Cookie', cookie)
      .attach('file', fileContent, {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })
      .expect(201);

    expect(documentsServiceMock.upload).toHaveBeenCalledOnce();

    const [receivedKnowledgeBaseId, receivedUserId, receivedFile] =
      documentsServiceMock.upload.mock.calls[0];

    expect(receivedKnowledgeBaseId).toBe(knowledgeBaseId);
    expect(receivedUserId).toBeDefined();
    expect(receivedFile.originalname).toBe('notes.txt');
    expect(receivedFile.buffer).toEqual(fileContent);
  });

  it('rejects a file larger than 10 MiB', async () => {
    const cookie = await createSessionCookie();
    const oversizedFile = Buffer.alloc(10 * 1024 * 1024 + 1);

    await request(app.getHttpServer())
      .post(`/knowledge-bases/${knowledgeBaseId}/documents`)
      .set('Cookie', cookie)
      .attach('file', oversizedFile, {
        filename: 'too-large.txt',
        contentType: 'text/plain',
      })
      .expect(413);

    expect(documentsServiceMock.upload).not.toHaveBeenCalled();
  });

  it('rejects more than one file in a request', async () => {
    const cookie = await createSessionCookie();

    await request(app.getHttpServer())
      .post(`/knowledge-bases/${knowledgeBaseId}/documents`)
      .set('Cookie', cookie)
      .attach('file', Buffer.from('first'), {
        filename: 'first.txt',
        contentType: 'text/plain',
      })
      .attach('file', Buffer.from('second'), {
        filename: 'second.txt',
        contentType: 'text/plain',
      })
      .expect(400);

    expect(documentsServiceMock.upload).not.toHaveBeenCalled();
  });

  it('rejects an unauthenticated upload', async () => {
    await request(app.getHttpServer())
      .post(`/knowledge-bases/${knowledgeBaseId}/documents`)
      .attach('file', Buffer.from('text'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })
      .expect(401);

    expect(documentsServiceMock.upload).not.toHaveBeenCalled();
  });
});