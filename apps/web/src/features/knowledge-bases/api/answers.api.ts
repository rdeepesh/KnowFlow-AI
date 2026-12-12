import { api } from '../../../lib/api/http';

export type AskSource = {
  source: string;
  documentId: string;
  documentName: string;
  chunkIndex: number;
  similarity: number;
};

export type AskResponse = {
  answer: string;
  sources: AskSource[];
};

export const answersApi = {
  async ask(
    knowledgeBaseId: string,
    query: string,
  ): Promise<AskResponse> {
    const response = await api.post<AskResponse>(
      `/knowledge-bases/${knowledgeBaseId}/ask`,
      { query, topK: 5 },
    );

    return response.data;
  },
};