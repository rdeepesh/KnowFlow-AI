import { useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useCurrentUser } from "../../auth/hooks/use-auth";
import {
  useCreateKnowledgeBase,
  useKnowledgeBases,
} from "../../knowledge-bases/hooks/use-knowledge-bases";
import { HeroFlow } from "../../../components/ui/hero-flow";
import { ConfirmActionDialog } from "../../../components/ui/confirm-action-dialog";
import { EditKnowledgeBaseDialog } from "../components/edit-knowledge-base-dialog";
import {
  useDeleteKnowledgeBase,
  useUpdateKnowledgeBase,
} from "../../knowledge-bases/hooks/use-knowledge-bases";
import type { KnowledgeBase } from "../../knowledge-bases/api/knowledge-bases.api";

const fieldClassName =
  "w-full rounded-xl border border-edge bg-ink px-4 text-sm text-text outline-none placeholder:text-dim focus:border-brand focus:ring-2 focus:ring-brand/20";

export function DashboardPage() {
  const { data: user } = useCurrentUser();
  const knowledgeBases = useKnowledgeBases();
  const createKnowledgeBase = useCreateKnowledgeBase();
  const updateKnowledgeBase = useUpdateKnowledgeBase();
  const deleteKnowledgeBase = useDeleteKnowledgeBase();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [editingKnowledgeBase, setEditingKnowledgeBase] = useState<KnowledgeBase | null>(null);
  const [knowledgeBaseToDelete, setKnowledgeBaseToDelete] = useState<KnowledgeBase | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const filteredKnowledgeBases = useMemo(() => {
    const bases = knowledgeBases.data ?? [];
    const query = search.trim().toLowerCase();

    if (!query) return bases;

    return bases.filter((base) => base.name.toLowerCase().includes(query));
  }, [knowledgeBases.data, search]);

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) return;

    createKnowledgeBase.mutate(
      {
        name: trimmedName,
        ...(description.trim() ? { description: description.trim() } : {}),
      },
      {
        onSuccess: () => {
          setName("");
          setDescription("");
        },
      },
    );
  }

  return (
    <main className="dot-grid min-h-[calc(100vh-72px)]">
      <section className="w-full px-6 pt-10 pb-12 lg:px-20">
        <div className="flex items-center justify-between gap-8">
          <div className="flex min-w-0 max-w-3xl flex-col gap-4">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-mint">
              RETRIEVAL-AUGMENTED WORKSPACE
            </p>

            <h1 className="font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              Good to see you, {user?.displayName ?? "there"}.
              <br />
              <span className="text-brand-soft">
                Ask your documents anything.
              </span>
            </h1>

            <p className="max-w-2xl text-muted">
              Upload sources, and every answer comes back with citations you can
              check.
            </p>
          </div>

          <HeroFlow />
        </div>

        <div className="mt-8 flex flex-col gap-6 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col rounded-2xl border border-line bg-panel/95 p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold">
                  Your knowledge bases
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  Organize documents into focused workspaces.
                </p>
              </div>

              {knowledgeBases.data && knowledgeBases.data.length > 0 && (
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search workspaces"
                  aria-label="Search workspaces"
                  className="h-10 w-full rounded-lg border border-edge bg-ink px-3 text-sm outline-none placeholder:text-dim focus:border-brand sm:w-60"
                />
              )}
            </div>

            {knowledgeBases.isPending && (
              <p className="mt-8 text-sm text-muted">
                Loading knowledge bases…
              </p>
            )}

            {knowledgeBases.isError && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-amber/30 bg-amber/5 p-4"
              >
                <p className="text-sm text-amber">
                  Could not load your knowledge bases.
                </p>
                <button
                  type="button"
                  onClick={() => void knowledgeBases.refetch()}
                  className="mt-3 cursor-pointer text-sm font-medium text-brand-soft hover:text-white"
                >
                  Try again
                </button>
              </div>
            )}

            {knowledgeBases.isSuccess &&
              knowledgeBases.data.length === 0 && (
                <button
                  type="button"
                  onClick={() => nameRef.current?.focus()}
                  className="mt-6 flex min-h-60 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-edge text-sm text-muted transition hover:border-brand hover:bg-brand/5"
                >
                  <span className="flex size-11 items-center justify-center rounded-full border border-brand text-2xl text-brand-soft">
                    +
                  </span>
                  <span className="font-medium">
                    Add your first workspace
                  </span>
                  <span className="text-xs text-dim">
                    Start by giving your documents a home.
                  </span>
                </button>
              )}

            {knowledgeBases.isSuccess &&
              knowledgeBases.data.length > 0 &&
              filteredKnowledgeBases.length === 0 && (
                <p className="mt-8 text-sm text-muted">
                  No workspaces match “{search}”.
                </p>
              )}

            {filteredKnowledgeBases.length > 0 && (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {filteredKnowledgeBases.map((knowledgeBase) => (
                  <article
                    key={knowledgeBase.id}
                    className="flex min-h-60 flex-col gap-3 rounded-2xl border border-brand/40 bg-linear-160 from-[#171b3a] to-[#0f1428] p-5 transition hover:border-brand"
                  >
                    <Link to={`/knowledge-bases/${knowledgeBase.id}`} className="group flex flex-1 flex-col gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-brand">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-[#262a5c] text-brand-soft">
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          aria-hidden="true"
                        >
                          <path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z" />
                          <path d="M4 20a2 2 0 0 0 2 1h13" />
                        </svg>
                      </span>

                      <span className="rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 font-mono text-[10px] tracking-wide text-mint">
                        WORKSPACE
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold">
                      {knowledgeBase.name}
                    </h3>

                    <p className="line-clamp-2 text-sm leading-relaxed text-muted">
                      {knowledgeBase.description || "No description added."}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/5 pt-3 text-xs text-dim">
                      <span>
                        Created{" "}
                        {new Date(
                          knowledgeBase.createdAt,
                        ).toLocaleDateString()}
                      </span>
                      <span className="font-medium text-brand-soft">
                        Open →
                      </span>
                    </div>
                    </Link>
                    <div className="flex items-center justify-between gap-3 border-t border-white/5 pt-3">
                      <span className="text-xs text-dim">
                        {knowledgeBase._count?.documents ?? 0} documents · {knowledgeBase._count?.conversations ?? 0} chats
                      </span>
                      <div className="flex gap-3 text-xs font-medium">
                        <button type="button" onClick={() => setEditingKnowledgeBase(knowledgeBase)} className="cursor-pointer text-brand-soft hover:text-white">Edit</button>
                        <button type="button" onClick={() => setKnowledgeBaseToDelete(knowledgeBase)} className="cursor-pointer text-amber hover:text-white">Delete</button>
                      </div>
                    </div>
                  </article>
                ))}

                <button
                  type="button"
                  onClick={() => nameRef.current?.focus()}
                  className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-edge text-sm text-dim transition hover:border-brand hover:bg-brand/5"
                >
                  <span className="flex size-10 items-center justify-center rounded-full border border-brand text-2xl text-brand-soft">
                    +
                  </span>
                  Add another workspace
                </button>
              </div>
            )}
          </section>

          <form
            onSubmit={handleCreate}
            className="flex flex-col gap-3.5 rounded-2xl border border-line bg-panel/95 p-6 sm:p-7 lg:w-[380px] lg:shrink-0"
          >
            <h2 className="font-display text-xl font-semibold">
              Create a knowledge base
            </h2>
            <p className="mb-2 text-sm leading-relaxed text-muted">
              Give this workspace a name and an optional description.
            </p>

            <label
              htmlFor="knowledge-base-name"
              className="text-[13px] font-semibold"
            >
              Name
            </label>
            <input
              id="knowledge-base-name"
              ref={nameRef}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Product documentation"
              maxLength={80}
              required
              className={`${fieldClassName} h-12`}
            />

            <label
              htmlFor="knowledge-base-description"
              className="text-[13px] font-semibold"
            >
              Description
            </label>
            <textarea
              id="knowledge-base-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What information belongs here?"
              maxLength={500}
              rows={4}
              className={`${fieldClassName} min-h-32 resize-y py-3.5`}
            />

            <button
              type="submit"
              disabled={
                !name.trim() || createKnowledgeBase.isPending
              }
              className="mt-3 h-13 cursor-pointer rounded-xl bg-brand-btn text-[15px] font-semibold text-white shadow-[0_10px_30px_rgba(116,103,255,0.25)] transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              {createKnowledgeBase.isPending
                ? "Creating…"
                : "Create knowledge base"}
            </button>
          </form>
        </div>
      </section>
      {editingKnowledgeBase && (
        <EditKnowledgeBaseDialog
          knowledgeBase={editingKnowledgeBase}
          busy={updateKnowledgeBase.isPending}
          onCancel={() => setEditingKnowledgeBase(null)}
          onSave={(input) => updateKnowledgeBase.mutateAsync({ id: editingKnowledgeBase.id, input }).then(() => undefined)}
        />
      )}
      {knowledgeBaseToDelete && (
        <ConfirmActionDialog
          title={`Delete “${knowledgeBaseToDelete.name}”?`}
          description={
            <>
              <p>This permanently deletes this knowledge base and everything inside it:</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-text">
                <li>{knowledgeBaseToDelete._count?.documents ?? 0} uploaded document(s), including their processed chunks and saved files</li>
                <li>{knowledgeBaseToDelete._count?.conversations ?? 0} chat(s), including all messages and citations</li>
              </ul>
              <p className="mt-3 font-semibold text-amber">This cannot be undone.</p>
            </>
          }
          confirmLabel="Delete knowledge base"
          onCancel={() => setKnowledgeBaseToDelete(null)}
          onConfirm={() => deleteKnowledgeBase.mutateAsync(knowledgeBaseToDelete.id)}
        />
      )}
    </main>
  );
}
