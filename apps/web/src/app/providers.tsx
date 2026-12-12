import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { queryClient } from "../lib/query/query-client";
import { OfflineGate } from "../components/ui/offline-gate";

type Props = {
  children: React.ReactNode;
};

export function AppProviders({ children }: Props) {
  return (
    <QueryClientProvider client={queryClient}>
      <OfflineGate>{children}</OfflineGate>
      <Toaster position="top-right" richColors closeButton />
    </QueryClientProvider>
  );
}
