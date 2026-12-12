export const documentsKeys = {
  all: ['documents'] as const,
  byKnowledgeBase: (knowledgeBaseId: string) =>
    [...documentsKeys.all, knowledgeBaseId] as const,
};