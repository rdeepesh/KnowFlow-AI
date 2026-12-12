export const knowledgeBasesKeys = {
  all: ['knowledge-bases'] as const,
  list: () => [...knowledgeBasesKeys.all, 'list'] as const,
  detail: (id: string) => [...knowledgeBasesKeys.all, 'detail', id] as const,
};