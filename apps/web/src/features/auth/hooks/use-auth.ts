import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { queryClient } from '../../../lib/query/query-client';
import { getApiErrorMessage } from '../../../lib/api/get-api-error-message';
import { authApi } from '../api/auth.api';
import { authKeys } from '../auth.keys';
import { sessionHint } from '../session-hint';

export function useCurrentUser() {
  const hasSessionHint = sessionHint.exists();

  return useQuery({
    queryKey: authKeys.me,
    queryFn: authApi.me,
    enabled: hasSessionHint,
    initialData: hasSessionHint ? undefined : null,
    staleTime: Infinity,
    retry: false,
  });
}

export function useLogin() {
  const cache = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,
    retry: false,
    onSuccess: (user) => {
      sessionHint.set();
      cache.setQueryData(authKeys.me, user);
      toast.success('Signed in successfully.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: authApi.register,
    retry: false,
    onSuccess: () => {
      toast.success('Account created. You can sign in now.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function useLogout() {
  const cache = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    retry: false,
    onSuccess: () => {
      sessionHint.clear();
      cache.clear();
      cache.setQueryData(authKeys.me, null);
      toast.success('Signed out.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function clearAuthState() {
  sessionHint.clear();
  queryClient.clear();
  queryClient.setQueryData(authKeys.me, null);
}