import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { authKeys } from '../auth.keys';
import { sessionHint } from '../session-hint';

export function SessionExpiryListener() {
  const cache = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    function handleSessionExpired() {
      sessionHint.clear();
      cache.clear();
      cache.setQueryData(authKeys.me, null);

      toast.error('Your session expired. Please sign in again.');
      navigate('/login', { replace: true });
    }

    window.addEventListener('knowflow:session-expired', handleSessionExpired);

    return () => {
      window.removeEventListener(
        'knowflow:session-expired',
        handleSessionExpired,
      );
    };
  }, [cache, navigate]);

  return null;
}