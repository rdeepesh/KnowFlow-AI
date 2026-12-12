import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  knowledgeBasesApi,
  type CreateKnowledgeBaseInput,
} from '../api/knowledge-bases.api';
import { knowledgeBasesKeys } from '../knowledge-bases.keys';
import { getApiErrorMessage } from '../../../lib/api/get-api-error-message';

export function useKnowledgeBases() {
  return useQuery({
    queryKey: knowledgeBasesKeys.list(),
    queryFn: knowledgeBasesApi.list,
  });
}

export function useKnowledgeBase(id: string) {
  return useQuery({
    queryKey: knowledgeBasesKeys.detail(id),
    queryFn: () => knowledgeBasesApi.findOne(id),
    enabled: Boolean(id),
  });
}

export function useCreateKnowledgeBase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateKnowledgeBaseInput) =>
      knowledgeBasesApi.create(input),
    retry: false,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: knowledgeBasesKeys.all,
      });
      toast.success('Knowledge base created.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}