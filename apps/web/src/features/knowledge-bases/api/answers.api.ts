import { api } from '../../../lib/api/http';

export type AskSource = {
  source: string;
  documentId: string;
  documentName: string;
  chunkIndex: number;
  similarity: number;
};

export type AskResponse = {
  conversationId: string;
  answer: string;
  sources: AskSource[];
};

export type ConversationSummary = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  _count: {
    messages: number;
  };
};

export type ConversationMessage = {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  sources: AskSource[] | null;
  createdAt: string;
};

export const answersApi = {
  async ask(
    knowledgeBaseId: string,
    query: string,
    conversationId?: string,
  ): Promise<AskResponse> {
    const response = await api.post<AskResponse>(
      `/knowledge-bases/${knowledgeBaseId}/ask`,
      {
        query,
        topK: 5,
        ...(conversationId ? { conversationId } : {}),
      },
    );

    return response.data;
  },

  async listConversations(
    knowledgeBaseId: string,
  ): Promise<ConversationSummary[]> {
    const response = await api.get<ConversationSummary[]>(
      `/knowledge-bases/${knowledgeBaseId}/conversations`,
    );

    return response.data;
  },

  async getMessages(
    knowledgeBaseId: string,
    conversationId: string,
  ): Promise<ConversationMessage[]> {
    const response = await api.get<ConversationMessage[]>(
      `/knowledge-bases/${knowledgeBaseId}/conversations/${conversationId}`,
    );

    return response.data;
  },

  async removeConversation(knowledgeBaseId: string, conversationId: string): Promise<void> {
    await api.delete(`/knowledge-bases/${knowledgeBaseId}/conversations/${conversationId}`);
  },

};
