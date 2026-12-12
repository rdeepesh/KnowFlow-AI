import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '../../../lib/api/get-api-error-message';
import { answersApi } from '../api/answers.api';

export function useAskKnowledgeBase(knowledgeBaseId: string) {
  return useMutation({
    mutationFn: (query: string) =>
      answersApi.ask(knowledgeBaseId, query),
    retry: false,
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}