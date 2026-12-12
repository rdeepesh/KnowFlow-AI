import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { GoogleGenAI } from '@google/genai';
import { ServiceUnavailableException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AnswerService } from './answer.service.js';
import { RetrievalService } from './retrieval.service.js';

describe('AnswerService', () => {
  let answerService: AnswerService;
  let retrievalService: {
    search: ReturnType<typeof vi.fn>;
  };
  let generateSpy: ReturnType<typeof vi.spyOn>;

  const searchResults = [
    {
      documentId: 'document-1',
      documentName: 'sample.txt',
      chunkIndex: 0,
      content: 'The rich dad taught the author about financial literacy.',
      similarity: 0.82,
    },
  ];

  beforeEach(async () => {
    retrievalService = {
      search: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnswerService,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: vi.fn().mockReturnValue('test-api-key'),
            get: vi.fn().mockReturnValue('gemini-3.5-flash-lite'),
          },
        },
        {
          provide: RetrievalService,
          useValue: retrievalService,
        },
      ],
    }).compile();

    answerService = module.get(AnswerService);

    const ai = (answerService as unknown as { ai: GoogleGenAI }).ai;

    generateSpy = vi.spyOn(ai.interactions, 'create');
  });

  it('returns an answer and source references when relevant chunks are found', async () => {
    retrievalService.search.mockResolvedValue(searchResults);

    generateSpy.mockResolvedValue({
      output_text: 'The rich dad taught financial literacy [S1].',
    } as never);

    const result = await answerService.answer('knowledge-base-1', 'user-1', {
      query: 'What did the rich dad teach?',
      topK: 5,
    });

    expect(result.answer).toBe('The rich dad taught financial literacy [S1].');
    expect(result.sources).toEqual([
      {
        source: 'S1',
        documentId: 'document-1',
        documentName: 'sample.txt',
        chunkIndex: 0,
        similarity: 0.82,
      },
    ]);

    expect(retrievalService.search).toHaveBeenCalledWith(
      'knowledge-base-1',
      'user-1',
      {
        query: 'What did the rich dad teach?',
        topK: 5,
      },
    );
    expect(generateSpy).toHaveBeenCalledTimes(1);
  });

  it('returns the fallback answer and skips Gemini when no chunks are found', async () => {
    retrievalService.search.mockResolvedValue([]);

    const result = await answerService.answer('knowledge-base-1', 'user-1', {
      query: 'What is in this knowledge base?',
      topK: 5,
    });

    expect(result).toEqual({
      answer: "I couldn't find relevant information in this knowledge base.",
      sources: [],
    });
    expect(generateSpy).not.toHaveBeenCalled();
  });

  it('throws ServiceUnavailableException when Gemini fails', async () => {
    retrievalService.search.mockResolvedValue(searchResults);
    generateSpy.mockRejectedValue(new Error('Gemini returned 503'));

    
    await expect(
        answerService.answer('knowledge-base-1', 'user-1', {
            query: 'What did the rich dad teach?',
            topK: 5,
        }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(generateSpy).toHaveBeenCalledTimes(1);
  });
});
