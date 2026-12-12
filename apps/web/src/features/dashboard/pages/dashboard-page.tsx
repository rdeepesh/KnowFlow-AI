import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useCurrentUser, useLogout } from "../../auth/hooks/use-auth";
import {
  useCreateKnowledgeBase,
  useKnowledgeBases,
} from "../../knowledge-bases/hooks/use-knowledge-bases";

export function DashboardPage() {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const knowledgeBases = useKnowledgeBases();
  const createKnowledgeBase = useCreateKnowledgeBase();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createKnowledgeBase.mutate(
      {
        name: name.trim(),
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

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => navigate("/login", { replace: true }),
    });
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <a href="/dashboard" className="text-lg font-semibold">
            KnowFlow<span className="text-indigo-400"> AI</span>
          </a>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-400 sm:block">
              {user?.displayName ?? user?.email}
            </span>

            <button
              onClick={handleLogout}
              disabled={logout.isPending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut size={16} aria-hidden="true" />
              {logout.isPending ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <p className="text-sm font-medium tracking-wide text-indigo-300">
          KNOWLEDGE WORKSPACE
        </p>

        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
          Good to see you{user?.displayName ? `, ${user.displayName}` : ""}
        </h1>

        <p className="mt-3 max-w-2xl text-slate-400">
          Create a knowledge base, add documents, and ask questions grounded in
          your sources.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Your knowledge bases</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Organize documents into focused workspaces.
                </p>
              </div>
            </div>

            {knowledgeBases.isPending && (
              <p className="mt-8 text-sm text-slate-400">
                Loading knowledge bases…
              </p>
            )}

            {knowledgeBases.isError && (
              <div className="mt-8 rounded-xl border border-red-400/20 bg-red-400/5 p-4">
                <p className="text-sm text-red-300">
                  Could not load your knowledge bases.
                </p>
                <button
                  onClick={() => void knowledgeBases.refetch()}
                  className="mt-3 cursor-pointer text-sm font-medium text-indigo-300 hover:text-indigo-200"
                >
                  Try again
                </button>
              </div>
            )}

            {knowledgeBases.isSuccess && knowledgeBases.data.length === 0 && (
              <div className="mt-8 rounded-xl border border-dashed border-white/15 p-8 text-center">
                <h3 className="font-medium">No knowledge bases yet</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Create one using the form to get started.
                </p>
              </div>
            )}

            {knowledgeBases.isSuccess && knowledgeBases.data.length > 0 && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {knowledgeBases.data.map((knowledgeBase) => (
                  <Link
                    key={knowledgeBase.id}
                    to={`/knowledge-bases/${knowledgeBase.id}`}
                    className="block rounded-xl border border-white/10 bg-slate-950/70 p-5 transition hover:border-indigo-400/40"
                  >
                    <h3 className="truncate font-semibold">
                      {knowledgeBase.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      {knowledgeBase.description || "No description"}
                    </p>
                    <p className="mt-4 text-xs text-slate-500">
                      Created{" "}
                      {new Date(knowledgeBase.createdAt).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <aside className="h-fit rounded-2xl border border-white/10 bg-slate-900/80 p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Create a knowledge base</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Give this workspace a name and an optional description.
            </p>

            <form onSubmit={handleCreate} className="mt-6 grid gap-5">
              <label className="grid gap-2 text-sm font-medium text-slate-200">
                Name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Product documentation"
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-white/10 bg-slate-950 px-3.5 py-3 text-white outline-none placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-slate-200">
                Description
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What information belongs here?"
                  maxLength={500}
                  rows={4}
                  className="w-full resize-y rounded-lg border border-white/10 bg-slate-950 px-3.5 py-3 text-white outline-none placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                />
              </label>

              <button
                type="submit"
                disabled={createKnowledgeBase.isPending || !name.trim()}
                className="cursor-pointer rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {createKnowledgeBase.isPending
                  ? "Creating…"
                  : "Create knowledge base"}
              </button>
            </form>
          </aside>
        </div>
      </section>
    </main>
  );
}
