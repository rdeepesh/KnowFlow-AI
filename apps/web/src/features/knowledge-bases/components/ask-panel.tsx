import { useState, type FormEvent } from 'react';
import { useAskKnowledgeBase } from '../hooks/use-ask-knowledge-base';

type AskPanelProps = {
  knowledgeBaseId: string;
  hasReadyDocuments: boolean;
};

export function AskPanel({
  knowledgeBaseId,
  hasReadyDocuments,
}: AskPanelProps) {
  const [query, setQuery] = useState('');
  const ask = useAskKnowledgeBase(knowledgeBaseId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 3) return;

    ask.mutate(trimmedQuery);
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-6">
      <div>
        <h2 className="text-xl font-semibold">Ask your documents</h2>
        <p className="mt-1 text-sm text-slate-400">
          Get an answer grounded in your processed sources.
        </p>
      </div>

      {!hasReadyDocuments && (
        <p className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">
          Process a document first to ask questions.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 grid gap-3">
        <label htmlFor="knowledge-question" className="sr-only">
          Your question
        </label>
        <textarea
          id="knowledge-question"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="e.g. What does the document say about financial literacy?"
          disabled={!hasReadyDocuments || ask.isPending}
          className="w-full resize-y rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-400 disabled:opacity-60"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">{query.length}/1000</span>
          <button
            type="submit"
            disabled={
              !hasReadyDocuments ||
              ask.isPending ||
              query.trim().length < 3
            }
            className="cursor-pointer rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {ask.isPending ? 'Finding an answer…' : 'Ask question'}
          </button>
        </div>
      </form>

      {ask.data && (
        <div className="mt-6 border-t border-white/10 pt-6">
          <h3 className="font-semibold text-white">Answer</h3>
          <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-200">
            {ask.data.answer}
          </p>

          {ask.data.sources.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-semibold text-slate-300">
                Sources
              </h4>
              <ul className="mt-3 grid gap-2">
                {ask.data.sources.map((source) => (
                  <li
                    key={`${source.documentId}-${source.chunkIndex}`}
                    className="rounded-lg border border-white/10 bg-slate-950/60 px-4 py-3 text-sm"
                  >
                    <span className="font-semibold text-indigo-300">
                      [{source.source}]
                    </span>
                    <span className="ml-2 text-slate-200">
                      {source.documentName}
                    </span>
                    <span className="ml-2 text-slate-500">
                      Chunk {source.chunkIndex + 1}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}