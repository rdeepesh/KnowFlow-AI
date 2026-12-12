import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

const EMBEDDING_MODEL = 'gemini-embedding-2';
const EMBEDDING_DIMENSIONS = 1536;

@Injectable()
export class GeminiEmbeddingService {
  private readonly client: GoogleGenAI;

  constructor(configService: ConfigService) {
    this.client = new GoogleGenAI({
      apiKey: configService.getOrThrow<string>('GEMINI_API_KEY'),
    });
  }

  async embedDocumentChunk(title: string, text: string): Promise<number[]> {
    return this.embed(`title: ${title || 'none'} | text: ${text}`);
  }

  async embedQuery(query: string): Promise<number[]> {
    return this.embed(`task: question answering | query: ${query}`);
  }

  private async embed(input: string): Promise<number[]> {
    const response = await this.client.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: input,
      config: {
        outputDimensionality: EMBEDDING_DIMENSIONS,
      },
    });

    const values = response.embeddings?.[0]?.values;

    if (!values || values.length !== EMBEDDING_DIMENSIONS) {
      throw new BadGatewayException(
        'Gemini returned an embedding with an unexpected dimension',
      );
    }

    return values;
  }
}