import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '../../../lib/api/get-api-error-message';
import { documentsApi } from '../api/documents.api';
import { documentsKeys } from '../documents.keys';

export function useDocuments(knowledgeBaseId: string) {
  return useQuery({
    queryKey: documentsKeys.byKnowledgeBase(knowledgeBaseId),
    queryFn: () => documentsApi.list(knowledgeBaseId),
    enabled: Boolean(knowledgeBaseId),
  });
}

export function useUploadDocument(knowledgeBaseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => documentsApi.upload(knowledgeBaseId, file),
    retry: false,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: documentsKeys.byKnowledgeBase(knowledgeBaseId),
      });
      toast.success('Document uploaded.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function useProcessDocument(knowledgeBaseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) =>
      documentsApi.process(knowledgeBaseId, documentId),
    retry: false,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: documentsKeys.byKnowledgeBase(knowledgeBaseId),
      });
      toast.success('Document processing completed.');
    },
    onError: async (error) => {
      toast.error(getApiErrorMessage(error));
      await queryClient.invalidateQueries({
        queryKey: documentsKeys.byKnowledgeBase(knowledgeBaseId),
      });
    },
  });
}

export function useDeleteDocument(knowledgeBaseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) =>
      documentsApi.remove(knowledgeBaseId, documentId),
    retry: false,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: documentsKeys.byKnowledgeBase(knowledgeBaseId),
      });
      toast.success('Document deleted.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}