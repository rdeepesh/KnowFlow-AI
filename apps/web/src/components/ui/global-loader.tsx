import { useIsFetching } from "@tanstack/react-query";
import { useNavigation } from "react-router-dom";

export function GlobalLoader() {
  const navigation = useNavigation();

  const initialFetchCount = useIsFetching({
    predicate: (query) => query.state.data === undefined,
  });

  const isLoading = navigation.state !== "idle" || initialFetchCount > 0;

  if (!isLoading) return null;

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900 px-5 py-4 shadow-2xl">
        <span className="size-5 animate-spin rounded-full border-2 border-indigo-300/30 border-t-indigo-300" />
        <span className="text-sm font-medium text-slate-200">Loading…</span>
      </div>
    </div>
  );
}
