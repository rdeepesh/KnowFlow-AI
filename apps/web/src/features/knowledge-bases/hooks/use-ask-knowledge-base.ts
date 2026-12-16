import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '../../../lib/api/get-api-error-message';
import { answersApi } from '../api/answers.api';

export const conversationKeys = {
  all: ['conversations'] as const,
  byKnowledgeBase: (knowledgeBaseId: string) =>
    [...conversationKeys.all, knowledgeBaseId] as const,
  messages: (knowledgeBaseId: string, conversationId: string) =>
    [...conversationKeys.byKnowledgeBase(knowledgeBaseId), conversationId] as const,
};

export function useConversations(knowledgeBaseId: string) {
  return useQuery({
    queryKey: conversationKeys.byKnowledgeBase(knowledgeBaseId),
    queryFn: () => answersApi.listConversations(knowledgeBaseId),
    enabled: Boolean(knowledgeBaseId),
  });
}

export function useConversationMessages(
  knowledgeBaseId: string,
  conversationId: string | null,
) {
  return useQuery({
    queryKey: conversationKeys.messages(
      knowledgeBaseId,
      conversationId ?? '',
    ),
    queryFn: () =>
      answersApi.getMessages(knowledgeBaseId, conversationId!),
    enabled: Boolean(knowledgeBaseId && conversationId),
  });
}

export function useAskKnowledgeBase(knowledgeBaseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      query,
      conversationId,
    }: {
      query: string;
      conversationId?: string;
    }) => answersApi.ask(knowledgeBaseId, query, conversationId),
    retry: false,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: conversationKeys.byKnowledgeBase(knowledgeBaseId),
        }),
        queryClient.invalidateQueries({
          queryKey: conversationKeys.messages(
            knowledgeBaseId,
            result.conversationId,
          ),
        }),
      ]);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function useDeleteConversation(knowledgeBaseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) =>
      answersApi.removeConversation(knowledgeBaseId, conversationId),
    retry: false,
    onSuccess: async (_result, conversationId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: conversationKeys.byKnowledgeBase(knowledgeBaseId),
        }),
        queryClient.removeQueries({
          queryKey: conversationKeys.messages(knowledgeBaseId, conversationId),
        }),
      ]);
      toast.success("Chat deleted.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
