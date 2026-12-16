import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  useAskKnowledgeBase,
  useConversationMessages,
  useConversations,
} from "../hooks/use-ask-knowledge-base";

type AskPanelProps = {
  knowledgeBaseId: string;
  hasReadyDocuments: boolean;
};

export function AskPanel({
  knowledgeBaseId,
  hasReadyDocuments,
}: AskPanelProps) {
  const [query, setQuery] = useState("");
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);

  const conversations = useConversations(knowledgeBaseId);
  const messages = useConversationMessages(
    knowledgeBaseId,
    activeConversationId,
  );
  const ask = useAskKnowledgeBase(knowledgeBaseId);

  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = messagesRef.current;
    if (!container) return;

    container.scrollTop = container.scrollHeight;
  }, [messages.data?.length, ask.isPending, activeConversationId]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 3) return;

    ask.mutate(
      {
        query: trimmedQuery,
        conversationId: activeConversationId ?? undefined,
      },
      {
        onSuccess: (result) => {
          setActiveConversationId(result.conversationId);
          setQuery("");
        },
      },
    );
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Ask your documents</h2>
          <p className="mt-1 text-sm text-slate-400">
            Ask questions grounded in your processed sources.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveConversationId(null)}
          disabled={!hasReadyDocuments || ask.isPending}
          className="cursor-pointer rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + New chat
        </button>
      </div>

      {!hasReadyDocuments && (
        <p className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">
          Process a document first to ask questions.
        </p>
      )}

      {hasReadyDocuments && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="rounded-xl border border-white/10 bg-slate-950/50 p-3">
            {/* History content */}
            <h3 className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Recent conversations
            </h3>

            {conversations.isPending && (
              <p className="px-2 py-3 text-sm text-slate-500">
                Loading history…
              </p>
            )}

            {conversations.isError && (
              <button
                type="button"
                onClick={() => void conversations.refetch()}
                className="px-2 py-3 text-left text-sm text-red-300"
              >
                Could not load history. Try again.
              </button>
            )}

            {conversations.data?.length === 0 && (
              <p className="px-2 py-3 text-sm text-slate-500">
                Your conversations will appear here.
              </p>
            )}

            <div className="grid gap-1">
              {conversations.data?.map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => setActiveConversationId(conversation.id)}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-left text-sm transition -full min-w-0 overflow-hidden ${
                    activeConversationId === conversation.id
                      ? "bg-indigo-500/15 text-indigo-200"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  <span className="block truncate">{conversation.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {conversation._count.messages} messages
                  </span>
                </button>
              ))}
            </div>
          </aside>

          <div className="min-w-0">
            {/* Messages and question form */}
            {activeConversationId && messages.isPending && (
              <p className="py-6 text-sm text-slate-400">
                Loading conversation…
              </p>
            )}

            {activeConversationId && messages.isError && (
              <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
                Could not load this conversation.
                <button
                  type="button"
                  onClick={() => void messages.refetch()}
                  className="ml-2 cursor-pointer text-indigo-300"
                >
                  Try again
                </button>
              </div>
            )}

            {messages.data && (
              <div
                ref={messagesRef}
                className="mb-5 flex max-h-[520px] min-h-[260px] min-w-0 flex-col gap-4 overflow-y-auto overflow-x-hidden pr-2"
              >
                {messages.data.map((message) => (
                  <article
                    key={message.id}
                    className={`w-fit min-w-0 max-w-[90%] break-words rounded-2xl border px-4 py-3 sm:max-w-[75%] ${
                      message.role === "USER"
                        ? "self-end rounded-br-md border-indigo-400/20 bg-indigo-500/15"
                        : "self-start rounded-bl-md border-white/10 bg-slate-950/70"
                    }`}
                  >
                    <p className="mb-1 text-xs font-medium text-slate-400">
                      {message.role === "USER" ? "You" : "KnowFlow AI"}
                    </p>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-100">
                      {message.content}
                    </p>

                    {message.role === "ASSISTANT" &&
                      message.sources &&
                      message.sources.length > 0 && (
                        <div className="mt-3 border-t border-white/10 pt-3">
                          <p className="mb-2 text-xs font-medium text-slate-400">
                            Sources
                          </p>
                          <ul className="grid gap-2">
                            {message.sources.map((source) => (
                              <li
                                key={`${message.id}-${source.documentId}-${source.chunkIndex}`}
                                className="text-xs text-slate-400"
                              >
                                <span className="font-semibold text-indigo-300">
                                  [{source.source}]
                                </span>{" "}
                                {source.documentName} · Chunk{" "}
                                {source.chunkIndex + 1}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </article>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-3">
              <label htmlFor="knowledge-question" className="sr-only">
                Your question
              </label>
              <textarea
                id="knowledge-question"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Ask a question about your documents…"
                disabled={!hasReadyDocuments || ask.isPending}
                className="w-full resize-y rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-400 disabled:opacity-60"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {query.length}/1000
                </span>
                <button
                  type="submit"
                  disabled={
                    !hasReadyDocuments ||
                    ask.isPending ||
                    query.trim().length < 3
                  }
                  className="cursor-pointer rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {ask.isPending ? "Finding an answer…" : "Ask question"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
