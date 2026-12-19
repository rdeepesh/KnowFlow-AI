import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { ArrowLeft, MessageSquare, Pencil, Sparkles, Trash2, Upload } from "lucide-react";
import Markdown from "react-markdown";
import { Link, useParams } from "react-router-dom";
import remarkGfm from "remark-gfm";
import {
  useDeleteDocument,
  useDocuments,
  useProcessDocument,
  useUploadDocument,
} from "../../../features/documents/hooks/use-documents";
import type {
  DocumentStatus,
  KnowledgeDocument,
} from "../../../features/documents/api/documents.api";
import {
  useAskKnowledgeBase,
  useConversationMessages,
  useConversations,
  useDeleteConversation,
} from "../hooks/use-ask-knowledge-base";
import type {
  ConversationMessage,
  ConversationSummary,
} from "../api/answers.api";
import { useKnowledgeBase, useUpdateKnowledgeBase } from "../hooks/use-knowledge-bases";
import { ConfirmDelete } from "../../../components/ui/confirm-delete";
import { ConfirmActionDialog } from "../../../components/ui/confirm-action-dialog";
import { EditKnowledgeBaseDialog } from "../../dashboard/components/edit-knowledge-base-dialog";

const sectionLabel =
  "font-mono text-[11px] font-medium tracking-[0.14em] text-dim";

function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024) return `${sizeBytes} B`;
  if (sizeBytes < 1024 * 1024) return `${(sizeBytes / 1024).toFixed(1)} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatConversationDate(value: string) {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "today";
  if (date.toDateString() === yesterday.toDateString()) return "yesterday";
  return date.toLocaleDateString();
}

function injectCitationLinks(text: string) {
  return text.replace(/\[S\d+(?:,\s*S\d+)*\]/g, (match) => {
    const sourceIds = match.slice(1, -1).split(/,\s*/);
    return sourceIds.map((id) => `[${id}](#citation-${id})`).join(" ");
  });
}

function AnswerWithCitations({
  text,
  onCitationClick,
}: {
  text: string;
  onCitationClick: (sourceId: string) => void;
}) {
  const markdownText = useMemo(() => injectCitationLinks(text), [text]);

  return (
    <div className="space-y-2.5 break-words text-sm leading-6 text-text">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="leading-6">{children}</p>,
          strong: ({ children }) => (
            <strong className="font-semibold text-white">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          h1: ({ children }) => (
            <h3 className="mt-3 font-display text-base font-semibold text-white first:mt-0">
              {children}
            </h3>
          ),
          h2: ({ children }) => (
            <h3 className="mt-3 font-display text-base font-semibold text-white first:mt-0">
              {children}
            </h3>
          ),
          h3: ({ children }) => (
            <h4 className="mt-2.5 font-display text-[15px] font-semibold text-white first:mt-0">
              {children}
            </h4>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-1.5 pl-5 marker:text-brand-soft">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-1.5 pl-5 marker:text-brand-soft">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-6 [&>ol]:mt-1.5 [&>p]:my-0 [&>ul]:mt-1.5">
              {children}
            </li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-brand-soft/50 pl-3 text-muted italic">
              {children}
            </blockquote>
          ),
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-xl border border-edge bg-ink/90 p-3 font-mono text-xs leading-5 text-text [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0">
              {children}
            </pre>
          ),
          code: ({ children }) => (
            <code className="rounded border border-edge/60 bg-ink/80 px-1.5 py-0.5 font-mono text-xs text-brand-soft">
              {children}
            </code>
          ),
          hr: () => <hr className="my-3 border-edge" />,
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-xl border border-edge">
              <table className="w-full border-collapse text-left text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-ink/80 text-dim">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-edge px-3 py-2 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-t border-edge/70 px-3 py-2">{children}</td>
          ),
          a: ({ href, children }) => {
            if (href?.startsWith("#citation-")) {
              const sourceId = href.slice("#citation-".length);
              return (
                <button
                  type="button"
                  onClick={() => onCitationClick(sourceId)}
                  className="mx-0.5 inline-flex items-center rounded-md bg-mint/10 px-1.5 py-0.5 font-mono text-xs font-semibold text-mint transition hover:bg-mint/20"
                  aria-label={`Show source ${sourceId}`}
                >
                  {children}
                </button>
              );
            }

            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-soft underline underline-offset-2 hover:text-white"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {markdownText}
      </Markdown>
    </div>
  );
}

function statusClassName(status: DocumentStatus) {
  if (status === "READY") {
    return "border-mint/25 bg-mint/10 text-mint";
  }

  if (status === "FAILED") {
    return "border-amber/25 bg-amber/10 text-amber";
  }

  return "border-brand/25 bg-brand/10 text-brand-soft";
}

export function KnowledgeBaseDetailPage() {
  const { knowledgeBaseId = "" } = useParams();

  const knowledgeBase = useKnowledgeBase(knowledgeBaseId);
  const documents = useDocuments(knowledgeBaseId);
  const conversations = useConversations(knowledgeBaseId);
  const updateKnowledgeBase = useUpdateKnowledgeBase();
  const upload = useUploadDocument(knowledgeBaseId);
  const processDocument = useProcessDocument(knowledgeBaseId);
  const deleteDocument = useDeleteDocument(knowledgeBaseId);
  const ask = useAskKnowledgeBase(knowledgeBaseId);
  const deleteConversation = useDeleteConversation(knowledgeBaseId);

  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [isNewChat, setIsNewChat] = useState(false);
  const [question, setQuestion] = useState("");
  const [questionError, setQuestionError] = useState("");
  const [fileError, setFileError] = useState("");
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  const [documentToDelete, setDocumentToDelete] =
    useState<KnowledgeDocument | null>(null);
  const [conversationToDelete, setConversationToDelete] =
    useState<ConversationSummary | null>(null);
  const [isEditingKnowledgeBase, setIsEditingKnowledgeBase] = useState(false);

  const conversationId = isNewChat
    ? null
    : (activeConversationId ?? conversations.data?.[0]?.id ?? null);

  const messages = useConversationMessages(knowledgeBaseId, conversationId);

  const chatScrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;

    container.scrollTop = container.scrollHeight;
  }, [messages.data?.length, ask.isPending, conversationId]);

  const hasReadyDocuments =
    documents.data?.some((document) => document.status === "READY") ?? false;

  function openConversation(id: string) {
    setActiveConversationId(id);
    setIsNewChat(false);
    setActiveSourceId(null);
    setQuestionError("");
  }

  function startNewChat() {
    setActiveConversationId(null);
    setIsNewChat(true);
    setActiveSourceId(null);
    setQuestion("");
    setQuestionError("");
  }

  async function handleAsk(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = question.trim();
    if (trimmedQuestion.length < 3 || ask.isPending) return;

    setQuestionError("");

    try {
      const result = await ask.mutateAsync({
        query: trimmedQuestion,
        ...(conversationId ? { conversationId } : {}),
      });

      setActiveConversationId(result.conversationId);
      setIsNewChat(false);
      setQuestion("");
      setActiveSourceId(null);
    } catch {
      setQuestionError("Could not get an answer. Your question is still here.");
    }
  }

  function handleQuestionKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function handleUploadFile(file: File | undefined) {
    setFileError("");
    if (!file) return;

    const supported =
      file.name.toLowerCase().endsWith(".txt") ||
      file.name.toLowerCase().endsWith(".md");

    if (!supported) {
      setFileError("Choose a .txt or .md file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError("The maximum file size is 10 MiB.");
      return;
    }

    upload.mutate(file);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    handleUploadFile(event.dataTransfer.files[0]);
  }

  if (knowledgeBase.isPending) {
    return (
      <main className="dot-grid flex min-h-[calc(100dvh-72px)] items-center justify-center bg-ink text-muted">
        Loading knowledge base…
      </main>
    );
  }

  if (knowledgeBase.isError || !knowledgeBase.data) {
    return (
      <main className="dot-grid flex min-h-[calc(100dvh-72px)] flex-col items-center justify-center gap-4 bg-ink p-6 text-text">
        <p>Could not load this knowledge base.</p>
        <Link to="/dashboard" className="text-brand-soft hover:text-white">
          Back to dashboard
        </Link>
      </main>
    );
  }

  return (
    <>
      <main className="dot-grid flex h-[calc(100dvh-72px)] flex-col overflow-hidden bg-ink bg-[radial-gradient(ellipse_at_75%_15%,rgba(116,103,255,0.14),transparent_45%),radial-gradient(circle_at_1px_1px,rgba(116,103,255,0.12)_1px,transparent_0)] [background-size:auto,28px_28px] text-text">
        <section className="flex shrink-0 items-end justify-between gap-6 px-6 pt-6 pb-5 lg:px-20">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="text-sm text-dim">
              <Link
                to="/dashboard"
                className="text-brand-soft hover:text-white"
              >
                Dashboard
              </Link>
              <span className="mx-2">/</span>
              <span>Knowledge base</span>
            </nav>

            <div className="mt-2 flex min-w-0 items-center gap-3">
              <h1 className="truncate font-display text-2xl font-bold sm:text-3xl">
                {knowledgeBase.data.name}
              </h1>
              <button
                type="button"
                onClick={() => setIsEditingKnowledgeBase(true)}
                aria-label="Edit knowledge base"
                title="Edit knowledge base"
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-dim transition hover:bg-brand/10 hover:text-brand-soft"
              >
                <Pencil size={16} aria-hidden="true" />
              </button>
            </div>

            {knowledgeBase.data.description && (
              <p className="mt-2 truncate text-sm text-muted sm:text-base">
                {knowledgeBase.data.description}
              </p>
            )}
          </div>

          <Link
            to="/dashboard"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-edge px-4 text-sm font-medium text-text transition hover:border-brand hover:bg-white/5"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            <span className="hidden sm:inline">Back to dashboard</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </section>

        <div className="flex min-h-0 flex-1 gap-6 px-6 pb-7 lg:px-20">
          <aside className="hidden min-h-0 w-[260px] shrink-0 flex-col gap-3 overflow-hidden rounded-2xl border border-line bg-panel p-5 lg:flex">
            <button
              type="button"
              onClick={startNewChat}
              disabled={!hasReadyDocuments || ask.isPending}
              className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-btn text-sm font-semibold text-white transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-50"
            >
              + New chat
            </button>
            <div className="flex min-h-0 flex-1 flex-col">
              <p className={`${sectionLabel} my-3`}>RECENT CHATS</p>

              {conversations.isPending && (
                <p className="px-2 py-2 text-sm text-dim">Loading chats…</p>
              )}

              {conversations.isError && (
                <button
                  type="button"
                  onClick={() => void conversations.refetch()}
                  className="rounded-lg px-2 py-2 text-left text-sm text-amber hover:bg-white/5"
                >
                  Could not load chats. Try again.
                </button>
              )}

              {conversations.data?.length === 0 && (
                <p className="px-2 py-2 text-sm text-dim">
                  Your conversations will appear here.
                </p>
              )}

              <div className="grid min-h-0 flex-1 content-start gap-1 overflow-y-auto">
                {conversations.data?.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`flex min-w-0 items-center gap-1 rounded-xl border pr-1 transition ${
                      conversationId === conversation.id
                        ? "border-brand/40 bg-brand/10"
                        : "border-transparent hover:bg-white/5"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openConversation(conversation.id)}
                      className={`min-w-0 flex-1 px-2 py-2.5 text-left ${conversationId === conversation.id ? "text-brand-soft" : "text-muted"}`}
                    >
                      <span className="block truncate text-sm">
                        {conversation.title}
                      </span>
                      <span className="mt-1 block text-xs text-dim">
                        {conversation._count.messages} messages
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete chat ${conversation.title}`}
                      onClick={() => setConversationToDelete(conversation)}
                      className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-dim hover:bg-amber/10 hover:text-amber"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex max-h-[42%] min-h-40 shrink-0 flex-col gap-2 border-t border-line pt-3 xl:hidden">
              <div className="flex items-center justify-between">
                <p className={sectionLabel}>DOCUMENTS</p>
                <span className="font-mono text-[10px] text-dim">
                  {documents.data?.length ?? 0}
                </span>
              </div>
              <label
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                className="flex min-h-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-edge p-2 text-center transition hover:border-brand"
              >
                <Upload
                  size={16}
                  aria-hidden="true"
                  className="text-brand-soft"
                />
                <span className="text-xs font-medium">Add documents</span>
                <span className="text-[10px] text-dim">
                  TXT or Markdown · max 10 MiB
                </span>
                <input
                  type="file"
                  accept=".txt,.md,text/plain,text/markdown"
                  className="sr-only"
                  aria-label="Browse files to upload"
                  onChange={(event) => {
                    handleUploadFile(event.currentTarget.files?.[0]);
                    event.currentTarget.value = "";
                  }}
                />
              </label>
              {(fileError || upload.isPending) && (
                <p
                  role={fileError ? "alert" : "status"}
                  className={`text-[10px] ${fileError ? "text-amber" : "text-muted"}`}
                >
                  {fileError || "Uploading document…"}
                </p>
              )}
              <div className="grid min-h-0 content-start gap-1 overflow-y-auto">
                {documents.isPending && (
                  <p className="px-1 py-1 text-xs text-dim">
                    Loading documents…
                  </p>
                )}
                {documents.isError && (
                  <button
                    type="button"
                    onClick={() => void documents.refetch()}
                    className="px-1 py-1 text-left text-xs text-amber"
                  >
                    Could not load documents. Try again.
                  </button>
                )}
                {documents.data?.map((document) => {
                  const canProcess =
                    document.status === "UPLOADED" ||
                    document.status === "FAILED" ||
                    document.status === "CHUNKED";
                  return (
                    <article
                      key={document.id}
                      className="rounded-lg border border-line bg-ink/50 p-2"
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          title={document.originalName}
                          tabIndex={0}
                          className="min-w-0 flex-1 truncate text-xs font-medium focus-visible:outline focus-visible:outline-brand"
                        >
                          {document.originalName}
                        </span>
                        <span
                          className={`shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[8px] ${statusClassName(document.status)}`}
                        >
                          {document.status}
                        </span>
                        <button
                          type="button"
                          aria-label={`Delete document ${document.originalName}`}
                          onClick={() => setDocumentToDelete(document)}
                          disabled={deleteDocument.isPending}
                          className="shrink-0 text-dim hover:text-amber"
                        >
                          <Trash2 size={12} aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] text-dim">
                        <span>{formatFileSize(document.sizeBytes)}</span>
                        {canProcess && (
                          <button
                            type="button"
                            onClick={() => processDocument.mutate(document.id)}
                            disabled={processDocument.isPending}
                            className="text-brand-soft hover:text-white disabled:opacity-50"
                          >
                            {processDocument.isPending &&
                            processDocument.variables === document.id
                              ? "Processing…"
                              : document.status === "FAILED"
                                ? "Retry"
                                : "Process"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </aside>

          <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-panel bg-radial-[at_50%_0%] from-brand/10 to-transparent to-45%">
            <div
              ref={chatScrollRef}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 sm:px-8 lg:px-10"
            >
              {!hasReadyDocuments && (
                <div className="m-auto max-w-lg rounded-2xl border border-amber/20 bg-amber/5 p-6 text-center">
                  <h2 className="font-display text-lg font-semibold">
                    Process a document to start chatting
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Once a document is ready, you can ask questions and inspect
                    the sources used in each answer.
                  </p>
                </div>
              )}

              {hasReadyDocuments && !conversationId && !ask.isPending && (
                <div className="m-auto flex max-w-xl flex-col items-center text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/15 text-brand-soft">
                    <Sparkles size={22} aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold">
                    Ask your documents
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Answers are grounded in this knowledge base and include
                    citations you can check.
                  </p>
                </div>
              )}

              {conversationId && messages.isPending && (
                <p className="m-auto text-sm text-muted">
                  Loading conversation…
                </p>
              )}

              {conversationId && messages.isError && (
                <div className="m-auto rounded-xl border border-amber/20 bg-amber/5 p-4 text-sm text-amber">
                  Could not load this conversation.
                  <button
                    type="button"
                    onClick={() => void messages.refetch()}
                    className="ml-2 underline"
                  >
                    Try again
                  </button>
                </div>
              )}

              {((conversationId && messages.data) || ask.isPending) && (
                <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
                  {conversationId &&
                    messages.data?.map((message) => (
                      <MessageBubble
                        key={message.id}
                        message={message}
                        activeSourceId={activeSourceId}
                        onCitationClick={(messageId, sourceId) => {
                          const chipId = `source-${messageId}-${sourceId}`;
                          setActiveSourceId(`${messageId}-${sourceId}`);
                          document.getElementById(chipId)?.scrollIntoView({
                            behavior: "smooth",
                            block: "nearest",
                          });
                        }}
                      />
                    ))}
                  {ask.isPending && <TypingBubble />}
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-line/70 px-4 pt-4 pb-5 sm:px-8 lg:px-10">
              <div className="mx-auto w-full max-w-4xl">
                {questionError && (
                  <p role="alert" className="mb-2 text-sm text-amber">
                    {questionError}
                  </p>
                )}

                {!hasReadyDocuments && (
                  <p className="mb-2 text-sm text-dim">
                    Add and process a document before asking a question.
                  </p>
                )}

                <form
                  onSubmit={handleAsk}
                  className="rounded-2xl bg-linear-90 from-brand to-mint p-[1.5px]"
                >
                  <div className="flex items-end gap-3 rounded-[15px] bg-ink px-4 py-3">
                    <label htmlFor="knowledge-question" className="sr-only">
                      Ask a question about your documents
                    </label>
                    <textarea
                      id="knowledge-question"
                      value={question}
                      onChange={(event) => {
                        setQuestion(event.target.value);
                        setQuestionError("");
                      }}
                      onKeyDown={handleQuestionKeyDown}
                      maxLength={1000}
                      rows={2}
                      placeholder="Ask a question about your documents…"
                      disabled={!hasReadyDocuments || ask.isPending}
                      className="max-h-36 min-h-12 min-w-0 flex-1 resize-y bg-transparent py-2 text-sm text-text outline-none placeholder:text-dim disabled:opacity-60"
                    />

                    <span className="pb-1 font-mono text-[10px] text-dim">
                      {question.length}/1000
                    </span>

                    <button
                      type="submit"
                      aria-label="Send question"
                      disabled={
                        !hasReadyDocuments ||
                        ask.isPending ||
                        question.trim().length < 3
                      }
                      className="cursor-pointer flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-btn text-lg text-white transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      ↑
                    </button>
                  </div>
                </form>

                <p className="mt-2 text-center text-[11px] text-dim">
                  Enter to send · Shift + Enter for a new line
                </p>
              </div>
            </div>
          </section>

          <aside className="hidden min-h-0 w-[300px] shrink-0 flex-col gap-3 overflow-hidden rounded-2xl border border-line bg-panel p-5 xl:flex">
            <h2 className="shrink-0 font-display font-semibold">
              Upload documents
            </h2>

            <label
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
              className="flex min-h-44 shrink-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-edge p-4 text-center transition hover:border-brand"
            >
              <Upload
                size={22}
                aria-hidden="true"
                className="text-brand-soft"
              />
              <span className="text-sm font-semibold">
                Drop files to upload
              </span>
              <span className="text-xs text-dim">
                TXT or Markdown · max 10 MiB
              </span>
              <span className="mt-1 rounded-lg bg-brand-btn px-4 py-2 text-xs font-semibold text-white">
                Browse files
              </span>
              <input
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                className="sr-only"
                aria-label="Browse files to upload"
                onChange={(event) => {
                  handleUploadFile(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
            </label>

            {(fileError || upload.isPending) && (
              <p
                role={fileError ? "alert" : "status"}
                className={`shrink-0 text-xs ${fileError ? "text-amber" : "text-muted"}`}
              >
                {fileError || "Uploading document…"}
              </p>
            )}

            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex shrink-0 items-center justify-between border-b border-line pb-2">
                <h3 className={sectionLabel}>DOCUMENTS</h3>
                <span className="font-mono text-[10px] text-dim">
                  {documents.data?.length ?? 0}
                </span>
              </div>

              <div className="mt-2 grid min-h-0 content-start gap-2 overflow-y-auto pr-1">
                {documents.isPending && (
                  <p className="px-1 py-2 text-sm text-dim">
                    Loading documents…
                  </p>
                )}

                {documents.isError && (
                  <button
                    type="button"
                    onClick={() => void documents.refetch()}
                    className="rounded-lg px-1 py-2 text-left text-sm text-amber"
                  >
                    Could not load documents. Try again.
                  </button>
                )}

                {documents.data?.length === 0 && (
                  <p className="px-1 py-2 text-sm text-dim">
                    Uploaded files will appear here.
                  </p>
                )}

                {documents.data?.map((document) => {
                  const canProcess =
                    document.status === "UPLOADED" ||
                    document.status === "FAILED" ||
                    document.status === "CHUNKED";
                  const processingThisDocument =
                    processDocument.isPending &&
                    processDocument.variables === document.id;

                  return (
                    <article
                      key={document.id}
                      className="rounded-xl border border-line bg-ink/50 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          title={document.originalName}
                          aria-label={`File name: ${document.originalName}`}
                          className="min-w-0 flex-1 truncate text-sm font-medium focus-visible:outline focus-visible:outline-brand"
                          tabIndex={0}
                        >
                          {document.originalName}
                        </span>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-1 font-mono text-[9px] ${statusClassName(document.status)}`}
                        >
                          {document.status}
                        </span>
                        <button
                          type="button"
                          aria-label={`Delete document ${document.originalName}`}
                          title={`Delete ${document.originalName}`}
                          onClick={() => setDocumentToDelete(document)}
                          disabled={deleteDocument.isPending}
                          className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-dim transition hover:bg-amber/10 hover:text-amber disabled:opacity-50"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>

                      <p className="mt-1 text-xs text-dim">
                        {formatFileSize(document.sizeBytes)}
                      </p>

                      {document.status !== "READY" && (
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                          {document.status === "PROCESSING" ? (
                            <div className="h-full w-2/5 animate-sweep bg-brand" />
                          ) : (
                            <div className="h-full w-full bg-brand/35" />
                          )}
                        </div>
                      )}

                      {canProcess && (
                        <button
                          type="button"
                          onClick={() => processDocument.mutate(document.id)}
                          disabled={processDocument.isPending}
                          className="mt-2 cursor-pointer text-xs font-medium text-brand-soft hover:text-white disabled:opacity-50"
                        >
                          {processingThisDocument
                            ? "Processing…"
                            : document.status === "FAILED"
                              ? "Retry processing"
                              : "Process document"}
                        </button>
                      )}

                      {document.errorMessage && (
                        <p className="mt-2 text-xs text-amber">
                          {document.errorMessage}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {documentToDelete && (
        <ConfirmDelete
          doc={{
            id: documentToDelete.id,
            name: documentToDelete.originalName,
            size: formatFileSize(documentToDelete.sizeBytes),
            date: new Date(documentToDelete.createdAt).toLocaleDateString(),
          }}
          onCancel={() => setDocumentToDelete(null)}
          onConfirm={(documentId) => deleteDocument.mutateAsync(documentId)}
        />
      )}
      {conversationToDelete && (
        <ConfirmActionDialog
          title="Delete this chat?"
          subject={{
            icon: <MessageSquare size={24} aria-hidden="true" />,
            title: conversationToDelete.title,
            meta: `${conversationToDelete._count.messages} messages · ${formatConversationDate(conversationToDelete.createdAt)}`,
          }}
          text="The chat, its messages and saved citations will be permanently removed. This action cannot be undone."
          confirmLabel="Delete chat"
          onCancel={() => setConversationToDelete(null)}
          onConfirm={async () => {
            const chatList = conversations.data ?? [];
            const deletedIndex = chatList.findIndex(
              (chat) => chat.id === conversationToDelete.id,
            );
            const nextChat =
              chatList[deletedIndex + 1] ?? chatList[deletedIndex - 1] ?? null;
            const deletingOpenChat = conversationId === conversationToDelete.id;

            await deleteConversation.mutateAsync(conversationToDelete.id);
            if (deletingOpenChat) {
              setActiveConversationId(nextChat?.id ?? null);
              setIsNewChat(!nextChat);
              setActiveSourceId(null);
              setQuestionError("");
            }
          }}
        />
      )}
      {isEditingKnowledgeBase && knowledgeBase.data && (
        <EditKnowledgeBaseDialog
          knowledgeBase={knowledgeBase.data}
          busy={updateKnowledgeBase.isPending}
          onCancel={() => setIsEditingKnowledgeBase(false)}
          onSave={async (input) => {
            await updateKnowledgeBase.mutateAsync({ id: knowledgeBaseId, input });
          }}
        />
      )}
    </>
  );
}

function TypingBubble() {
  return (
    <article
      role="status"
      aria-live="polite"
      aria-label="KnowFlow AI is typing"
      className="flex w-fit flex-col gap-2 self-start rounded-2xl rounded-bl-sm border border-line bg-panel/80 px-4 py-3.5"
    >
      <p className="text-xs font-medium text-dim">KnowFlow AI</p>
      <div className="flex h-5 items-center gap-1.5" aria-hidden="true">
        {[0, 160, 320].map((delay) => (
          <span
            key={delay}
            className="size-2 animate-typing rounded-full bg-brand-soft"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
      <span className="sr-only">Generating answer…</span>
    </article>
  );
}

function MessageBubble({
  message,
  activeSourceId,
  onCitationClick,
}: {
  message: ConversationMessage;
  activeSourceId: string | null;
  onCitationClick: (messageId: string, sourceId: string) => void;
}) {
  const isUser = message.role === "USER";
  const sources = message.sources ?? [];
  const visibleSources = sources.slice(0, 5);
  const hiddenSources = sources.slice(visibleSources.length);

  return (
    <div
      className={`flex w-fit max-w-[90%] flex-col gap-2 self-end sm:max-w-[78%] ${
        isUser ? "self-end" : "self-start"
      }`}
    >
      <article
        className={`flex w-full flex-col gap-2 rounded-2xl border px-4 py-3.5 ${
          isUser
            ? "rounded-br-sm border-brand/25 bg-[#262a5c]/80"
            : "rounded-bl-sm border-line bg-panel/80"
        }`}
      >
        <p className="text-xs font-medium text-dim">
          {isUser ? "You" : "KnowFlow AI"}
        </p>
        {isUser ? (
          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-text">
            {message.content}
          </p>
        ) : (
          <AnswerWithCitations
            text={message.content}
            onCitationClick={(sourceId) =>
              onCitationClick(message.id, sourceId)
            }
          />
        )}
      </article>

      {!isUser && sources.length > 0 && (
        <div
          className="grid w-full grid-cols-3 gap-1.5"
          aria-label="Sources for this answer"
        >
          {visibleSources.map((source) => {
            const activeId = `${message.id}-${source.source}`;
            const similarity = Number.isFinite(source.similarity)
              ? source.similarity.toFixed(2)
              : "—";

            return (
              <button
                key={`${source.documentId}-${source.chunkIndex}-${source.source}`}
                id={`source-${message.id}-${source.source}`}
                type="button"
                title={`${source.documentName} · Chunk ${source.chunkIndex + 1} · Similarity ${similarity}`}
                aria-label={`${source.source}, ${source.documentName}, chunk ${source.chunkIndex + 1}, similarity ${similarity}`}
                onClick={() => onCitationClick(message.id, source.source)}
                className={`group relative flex h-8 min-w-0 cursor-pointer items-center gap-1 rounded-full border px-2 text-left font-mono text-[10px] transition ${
                  activeSourceId === activeId
                    ? "border-mint/60 bg-mint/15 text-mint"
                    : "border-mint/20 bg-mint/5 text-mint hover:border-mint/45 hover:bg-mint/10"
                }`}
              >
                <span className="shrink-0 font-semibold">{source.source}</span>
                <span
                  title={source.documentName}
                  className="min-w-0 flex-1 truncate"
                >
                  {source.documentName}
                </span>
                <span className="shrink-0 text-dim">
                  Ch {source.chunkIndex + 1}
                </span>
                <span className="shrink-0 rounded-full bg-white/10 px-1.5 py-0.5 text-text">
                  {similarity}
                </span>
                <span className="pointer-events-none absolute left-0 top-full z-20 mt-1 hidden max-w-[min(80vw,28rem)] break-all rounded-lg border border-edge bg-panel px-2.5 py-1.5 font-sans text-xs text-text shadow-xl group-hover:block group-focus:block">
                  {source.documentName}
                </span>
              </button>
            );
          })}

          {hiddenSources.length > 0 && (
            <span
              tabIndex={0}
              title={hiddenSources
                .map(
                  (source) =>
                    `${source.source}: ${source.documentName}, chunk ${source.chunkIndex + 1}, similarity ${source.similarity.toFixed(2)}`,
                )
                .join("\n")}
              aria-label={`${hiddenSources.length} more sources. Focus to see source details.`}
              className="h-8 min-w-0 truncate rounded-full border border-line bg-ink/50 px-2.5 text-left font-mono text-[10px] text-muted focus-visible:outline focus-visible:outline-brand"
            >
              +{hiddenSources.length} more sources
            </span>
          )}
        </div>
      )}
    </div>
  );
}
