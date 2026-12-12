import { api } from "../../../lib/api/http";

export type DocumentStatus =
  | "UPLOADED"
  | "PROCESSING"
  | "CHUNKED"
  | "READY"
  | "FAILED";

export type KnowledgeDocument = {
  id: string;
  knowledgeBaseId: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  status: DocumentStatus;
  errorMessage?: string | null;
  createdAt: string;
};

export const documentsApi = {
  async list(knowledgeBaseId: string): Promise<KnowledgeDocument[]> {
    const response = await api.get<KnowledgeDocument[]>(
      `/knowledge-bases/${knowledgeBaseId}/documents`,
    );

    return response.data;
  },

  async upload(
    knowledgeBaseId: string,
    file: File,
  ): Promise<KnowledgeDocument> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post<KnowledgeDocument>(
      `/knowledge-bases/${knowledgeBaseId}/documents`,
      formData,
    );

    return response.data;
  },

  async process(
    knowledgeBaseId: string,
    documentId: string,
  ): Promise<KnowledgeDocument> {
    const response = await api.post<KnowledgeDocument>(
      `/knowledge-bases/${knowledgeBaseId}/documents/${documentId}/process`,
    );

    return response.data;
  },

  async remove(knowledgeBaseId: string, documentId: string): Promise<void> {
    await api.delete(
      `/knowledge-bases/${knowledgeBaseId}/documents/${documentId}`,
    );
  },
};
