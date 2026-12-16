import { useEffect, useRef, useState, type FormEvent } from "react";
import type { KnowledgeBase } from "../../knowledge-bases/api/knowledge-bases.api";

type EditKnowledgeBaseDialogProps = {
  knowledgeBase: KnowledgeBase;
  busy: boolean;
  onCancel: () => void;
  onSave: (input: { name: string; description?: string }) => Promise<void>;
};

export function EditKnowledgeBaseDialog({
  knowledgeBase,
  busy,
  onCancel,
  onSave,
}: EditKnowledgeBaseDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(knowledgeBase.name);
  const [description, setDescription] = useState(knowledgeBase.description ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    setError("");
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
      });
      onCancel();
    } catch {
      setError("Could not update this knowledge base. Please try again.");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-kb-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      className="m-auto w-[min(480px,calc(100%-32px))] rounded-3xl border border-edge bg-panel p-0 text-text shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop:bg-[#03050c]/75 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4 p-6 sm:p-7">
        <div>
          <h2 id="edit-kb-title" className="font-display text-xl font-bold">Edit knowledge base</h2>
          <p className="mt-1 text-sm text-muted">Change this workspace’s name or description.</p>
        </div>
        <label className="grid gap-2 text-sm font-medium">
          Name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={2}
            maxLength={80}
            required
            className="h-11 rounded-xl border border-edge bg-ink px-3 outline-none focus:border-brand"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={500}
            rows={4}
            className="resize-y rounded-xl border border-edge bg-ink px-3 py-2.5 outline-none focus:border-brand"
          />
        </label>
        {error && <p role="alert" className="text-sm text-amber">{error}</p>}
        <div className="flex gap-3 pt-1">
          <button type="button" disabled={busy} onClick={onCancel} className="h-11 flex-1 rounded-xl border border-edge text-sm font-semibold disabled:opacity-50">Cancel</button>
          <button type="submit" disabled={busy || name.trim().length < 2} className="h-11 flex-1 rounded-xl bg-brand-btn text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </dialog>
  );
}
