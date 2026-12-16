import { BadRequestException, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { DocumentsService } from './documents.service.js';

vi.mock('node:crypto', () => ({
  randomUUID: vi.fn(),
}));

vi.mock('node:fs/promises', () => ({
  mkdir: vi.fn(),
  unlink: vi.fn(),
  writeFile: vi.fn(),
}));

describe('DocumentsService', () => {
  const prisma = {
    knowledgeBase: {
      findFirst: vi.fn(),
    },
    document: {
      create: vi.fn(),
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
  };

  let service: DocumentsService;

  const makeFile = (
    originalname: string,
    buffer = Buffer.from('valid UTF-8 text'),
    size = buffer.length,
  ) =>
    ({
      originalname,
      mimetype: 'text/plain',
      size,
      buffer,
    }) as Express.Multer.File;

  beforeEach(() => {
    vi.clearAllMocks();

    prisma.knowledgeBase.findFirst.mockResolvedValue({
      id: 'knowledge-base-1',
    });

    prisma.document.create.mockResolvedValue({
      id: 'document-1',
      knowledgeBaseId: 'knowledge-base-1',
      originalName: 'notes.txt',
      mimeType: 'text/plain',
      sizeBytes: 16,
      status: 'UPLOADED',
      createdAt: new Date('2026-12-16T00:00:00.000Z'),
    });

    prisma.document.findFirst.mockResolvedValue({
      id: 'document-1',
      storageKey: 'stored-file.txt',
    });
    prisma.document.delete.mockResolvedValue({});

    vi.mocked(randomUUID).mockReturnValue(
      'test-storage-key' as ReturnType<typeof randomUUID>,
    );
    vi.mocked(mkdir).mockResolvedValue(undefined);
    vi.mocked(writeFile).mockResolvedValue(undefined);
    vi.mocked(unlink).mockResolvedValue(undefined);

    service = new DocumentsService(prisma as unknown as PrismaService);
  });

  it.each([
    ['notes.txt', 'text/plain'],
    ['notes.md', 'text/markdown'],
  ])('uploads supported file %s', async (name, mimeType) => {
    const file = makeFile(name);

    await service.upload('knowledge-base-1', 'user-1', file);

    expect(prisma.document.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          knowledgeBaseId: 'knowledge-base-1',
          originalName: name,
          mimeType,
          sizeBytes: file.size,
          storageKey: `test-storage-key.${name.split('.').pop()}`,
          status: 'UPLOADED',
        }),
      }),
    );
    expect(writeFile).toHaveBeenCalledOnce();
  });

  it('rejects PDF files under the current upload policy', async () => {
    await expect(
      service.upload(
        'knowledge-base-1',
        'user-1',
        makeFile('document.pdf', Buffer.from('%PDF-1.7')),
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(writeFile).not.toHaveBeenCalled();
    expect(prisma.document.create).not.toHaveBeenCalled();
  });

  it('rejects files larger than 10 MiB', async () => {
    const file = makeFile(
      'large.txt',
      Buffer.from('text'),
      10 * 1024 * 1024 + 1,
    );

    await expect(
      service.upload('knowledge-base-1', 'user-1', file),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(writeFile).not.toHaveBeenCalled();
    expect(prisma.document.create).not.toHaveBeenCalled();
  });

  it('rejects invalid UTF-8 text', async () => {
    const file = makeFile('invalid.txt', Buffer.from([0xff, 0xfe]));

    await expect(
      service.upload('knowledge-base-1', 'user-1', file),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(writeFile).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when the knowledge base is missing', async () => {
    prisma.knowledgeBase.findFirst.mockResolvedValue(null);

    await expect(
      service.upload('missing-knowledge-base', 'user-1', makeFile('notes.txt')),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(writeFile).not.toHaveBeenCalled();
    expect(prisma.document.create).not.toHaveBeenCalled();
  });

  it('deletes the saved file if creating the database record fails', async () => {
    prisma.document.create.mockRejectedValue(new Error('Database unavailable'));

    await expect(
      service.upload('knowledge-base-1', 'user-1', makeFile('notes.txt')),
    ).rejects.toThrow('Database unavailable');

    expect(writeFile).toHaveBeenCalledOnce();
    expect(unlink).toHaveBeenCalledOnce();
  });

  it('deletes the database record and stored file', async () => {
    const result = await service.remove(
      'knowledge-base-1',
      'document-1',
      'user-1',
    );

    expect(result).toEqual({
      id: 'document-1',
      deleted: true,
    });

    expect(prisma.document.delete).toHaveBeenCalledWith({
      where: { id: 'document-1' },
    });
    expect(unlink).toHaveBeenCalledOnce();
  });

  it('does not delete a file when the document is not found', async () => {
    prisma.document.findFirst.mockResolvedValue(null);

    await expect(
      service.remove('knowledge-base-1', 'missing-document', 'user-1'),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.document.delete).not.toHaveBeenCalled();
    expect(unlink).not.toHaveBeenCalled();
  });

  it('does not unlink a file when the storage key contains a directory path', async () => {
    prisma.document.findFirst.mockResolvedValue({
      id: 'document-1',
      storageKey: '../important.txt',
    });

    const result = await service.remove(
      'knowledge-base-1',
      'document-1',
      'user-1',
    );

    expect(result).toEqual({
      id: 'document-1',
      deleted: true,
    });

    expect(prisma.document.delete).toHaveBeenCalledWith({
      where: { id: 'document-1' },
    });
    expect(unlink).not.toHaveBeenCalled();
  });
});
