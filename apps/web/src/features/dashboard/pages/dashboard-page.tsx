import { useMemo, useRef, useState, type FormEvent } from "react";
import { BookOpen, Pencil, Trash2 } from "lucide-react";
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
    <main className="dot-grid min-h-[calc(100vh-72px)] bg-[radial-gradient(ellipse_at_75%_15%,rgba(116,103,255,0.14),transparent_45%),radial-gradient(circle_at_1px_1px,rgba(116,103,255,0.12)_1px,transparent_0)] [background-size:auto,28px_28px]">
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
                    className="flex min-h-60 flex-col gap-2.5 rounded-2xl border border-[#36398a] bg-linear-160 from-[#171b3a] to-[#0f1428] p-5.5 shadow-[0_18px_50px_rgba(116,103,255,0.14)] transition hover:border-brand"
                  >
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/knowledge-bases/${knowledgeBase.id}`}
                        aria-label={`Open ${knowledgeBase.name}`}
                        className="mr-auto flex size-11 items-center justify-center rounded-xl bg-[#262a5c] text-brand-soft outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <BookOpen size={22} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Edit ${knowledgeBase.name}`}
                        title="Edit workspace"
                        onClick={() => setEditingKnowledgeBase(knowledgeBase)}
                        className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-dim transition hover:bg-brand/10 hover:text-brand-soft"
                      >
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${knowledgeBase.name}`}
                        title="Delete workspace"
                        onClick={() => setKnowledgeBaseToDelete(knowledgeBase)}
                        className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-[#ff8a95] transition hover:bg-[#d92d43]/10 hover:text-[#ffb0b8]"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>

                    <Link
                      to={`/knowledge-bases/${knowledgeBase.id}`}
                      className="group flex min-w-0 flex-1 flex-col gap-2 outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <h3
                        className="truncate font-display text-lg font-semibold"
                        title={knowledgeBase.name}
                      >
                        {knowledgeBase.name}
                      </h3>
                      <p className="line-clamp-2 text-sm leading-relaxed text-muted">
                        {knowledgeBase.description || "No description added."}
                      </p>
                    </Link>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/5 pt-3 text-[13px] text-dim">
                      <span>
                        {knowledgeBase._count?.documents ?? 0} documents · {knowledgeBase._count?.conversations ?? 0} chats
                      </span>
                      <Link
                        to={`/knowledge-bases/${knowledgeBase.id}`}
                        className="flex min-h-11 shrink-0 items-center font-semibold text-brand-soft hover:text-white"
                      >
                        Open →
                      </Link>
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
          size="max-w-125"
          title="Delete this knowledge base?"
          subject={{
            icon: <BookOpen size={24} aria-hidden="true" />,
            title: knowledgeBaseToDelete.name,
            meta: knowledgeBaseToDelete.description ?? undefined,
          }}
          stats={[
            {
              value: knowledgeBaseToDelete._count?.documents ?? 0,
              label: (knowledgeBaseToDelete._count?.documents ?? 0) === 1 ? "document" : "documents",
              hint: "with processed chunks and saved files",
            },
            {
              value: knowledgeBaseToDelete._count?.conversations ?? 0,
              label: (knowledgeBaseToDelete._count?.conversations ?? 0) === 1 ? "chat" : "chats",
              hint: "with all messages and citations",
            },
          ]}
          text="Everything inside it will be permanently removed. This action cannot be undone."
          confirmWord={knowledgeBaseToDelete.name}
          confirmLabel="Delete knowledge base"
          onCancel={() => setKnowledgeBaseToDelete(null)}
          onConfirm={() => deleteKnowledgeBase.mutateAsync(knowledgeBaseToDelete.id)}
        />
      )}
    </main>
  );
}
