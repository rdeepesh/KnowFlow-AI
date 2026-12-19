import { useEffect, useRef, useState, type FormEvent } from "react";
import { Pencil } from "lucide-react";
import type { KnowledgeBase } from "../../knowledge-bases/api/knowledge-bases.api";

type EditKnowledgeBaseDialogProps = {
  knowledgeBase: KnowledgeBase;
  busy: boolean;
  onCancel: () => void;
  onSave: (input: { name: string; description: string }) => Promise<void>;
};

const fieldClassName =
  "w-full rounded-xl border border-edge bg-ink px-4 text-sm text-text outline-none focus:border-brand focus:ring-4 focus:ring-brand/20 disabled:opacity-60";

export function EditKnowledgeBaseDialog({
  knowledgeBase,
  busy,
  onCancel,
  onSave,
}: EditKnowledgeBaseDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(knowledgeBase.name);
  const [description, setDescription] = useState(knowledgeBase.description ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isBusy = busy || saving;
  const originalDescription = knowledgeBase.description ?? "";
  const changed =
    name.trim() !== knowledgeBase.name ||
    description.trim() !== originalDescription.trim();
  const canSave = changed && name.trim().length > 0 && !isBusy;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    nameRef.current?.focus();
    return () => dialog.close();
  }, []);

  async function save() {
    if (!canSave) return;
    setSaving(true);
    setError("");
    try {
      await onSave({ name: name.trim(), description: description.trim() });
      onCancel();
    } catch {
      setError("Could not save changes. Please try again.");
      setSaving(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save();
  }

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-labelledby="edit-kb-title"
      aria-describedby="edit-kb-description"
      onCancel={(event) => {
        event.preventDefault();
      }}
      className="m-auto w-[min(480px,calc(100%-32px))] animate-pop rounded-3xl bg-transparent bg-linear-160 from-brand via-edge via-38% to-edge p-[1.5px] text-text shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop:bg-[#03050c]/75 backdrop:backdrop-blur-sm"
    >
      <div className="rounded-[23px] bg-panel p-6 sm:p-8">
        <form onSubmit={submit} className="flex flex-col gap-[18px]">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="relative size-14 shrink-0">
              <span className="absolute inset-0 animate-ripple rounded-2xl border-2 border-brand" />
              <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[#262a5c] text-brand-soft">
                <Pencil size={26} />
              </span>
            </span>
            <div>
              <h2 id="edit-kb-title" className="font-display text-2xl font-bold">
                Edit knowledge base
              </h2>
              <p id="edit-kb-description" className="mt-1 text-sm text-muted">
                Change this workspace’s name or description.
              </p>
            </div>
          </div>

          <div>
            <div className="mb-2 flex justify-between">
              <label htmlFor="kb-edit-name" className="text-[13px] font-semibold">
                Name
              </label>
              <span className="font-mono text-[11.5px] text-dim" aria-live="polite">
                {name.length}/80
              </span>
            </div>
            <input
              ref={nameRef}
              id="kb-edit-name"
              autoFocus
              value={name}
              maxLength={80}
              required
              disabled={isBusy}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              className={`${fieldClassName} h-12`}
            />
          </div>

          <div>
            <div className="mb-2 flex justify-between">
              <label htmlFor="kb-edit-description" className="text-[13px] font-semibold">
                Description <span className="font-normal text-dim">(optional)</span>
              </label>
              <span className="font-mono text-[11.5px] text-dim" aria-live="polite">
                {description.length}/300
              </span>
            </div>
            <textarea
              id="kb-edit-description"
              value={description}
              maxLength={300}
              disabled={isBusy}
              onChange={(event) => {
                setDescription(event.target.value);
                setError("");
              }}
              className={`${fieldClassName} h-28 resize-none py-3.5 leading-relaxed`}
            />
          </div>

          {error && <p role="alert" className="text-sm text-amber">{error}</p>}

          <div className="mt-1 flex gap-3">
            <button
              type="button"
              disabled={isBusy}
              onClick={onCancel}
              className="h-12 flex-1 cursor-pointer rounded-xl border border-edge text-sm font-semibold hover:border-brand disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="h-12 flex-1 cursor-pointer rounded-xl bg-brand-btn text-sm font-semibold text-white shadow-[0_10px_30px_rgba(116,103,255,0.4)] disabled:opacity-40 disabled:shadow-none"
            >
              {isBusy ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
