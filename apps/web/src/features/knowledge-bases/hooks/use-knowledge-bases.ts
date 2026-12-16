import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  knowledgeBasesApi,
  type CreateKnowledgeBaseInput,
  type UpdateKnowledgeBaseInput,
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

export function useUpdateKnowledgeBase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateKnowledgeBaseInput }) =>
      knowledgeBasesApi.update(id, input),
    retry: false,
    onSuccess: async (knowledgeBase) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: knowledgeBasesKeys.all }),
        queryClient.invalidateQueries({ queryKey: knowledgeBasesKeys.detail(knowledgeBase.id) }),
      ]);
      toast.success("Knowledge base updated.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteKnowledgeBase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => knowledgeBasesApi.remove(id),
    retry: false,
    onSuccess: async (_result, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: knowledgeBasesKeys.all }),
        queryClient.removeQueries({ queryKey: knowledgeBasesKeys.detail(id) }),
      ]);
      toast.success("Knowledge base and its contents deleted.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
