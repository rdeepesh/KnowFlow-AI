import { api } from "../../../lib/api/http";

export type KnowledgeBase = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { documents: number; conversations: number };
};

export type CreateKnowledgeBaseInput = {
  name: string;
  description?: string;
};

export type UpdateKnowledgeBaseInput = Partial<CreateKnowledgeBaseInput>;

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

  async update(id: string, input: UpdateKnowledgeBaseInput): Promise<KnowledgeBase> {
    const response = await api.patch<KnowledgeBase>(`/knowledge-bases/${id}`, input);
    return response.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/knowledge-bases/${id}`);
  },
};
