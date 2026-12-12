import { QueryClientProvider } from '@tanstack/react-query';
import { ParticlesProvider } from '@tsparticles/react';
import type { Engine } from '@tsparticles/engine';
import { loadSlim } from '@tsparticles/slim';
import { Toaster } from 'sonner';
import { queryClient } from '../lib/query/query-client';

async function initializeParticles(engine: Engine): Promise<void> {
  await loadSlim(engine);
}

type Props = {
  children: React.ReactNode;
};

export function AppProviders({ children }: Props) {
  return (
    <ParticlesProvider init={initializeParticles}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </QueryClientProvider>
    </ParticlesProvider>
  );
}
