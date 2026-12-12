import { api } from "../../../lib/api/http";

export type KnowledgeBase = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateKnowledgeBaseInput = {
  name: string;
  description?: string;
};

export const knowledgeBasesApi = {
  async list(): Promise<KnowledgeBase[]> {
    const response = await api.get<KnowledgeBase[]>("/knowledge-bases");
    return response.data;
  },

  async create(input: CreateKnowledgeBaseInput): Promise<KnowledgeBase> {
    const response = await api.post<KnowledgeBase>("/knowledge-bases", input);
    return response.data;
  },

  async findOne(id: string): Promise<KnowledgeBase> {
    const response = await api.get<KnowledgeBase>(`/knowledge-bases/${id}`);
    return response.data;
  },
};
