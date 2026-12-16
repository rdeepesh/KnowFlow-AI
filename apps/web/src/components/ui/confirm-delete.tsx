import { useEffect, useRef, useState } from "react";

type ConfirmDeleteDoc = {
  id: string;
  name: string;
  size?: string;
  date?: string;
};

type ConfirmDeleteProps = {
  doc: ConfirmDeleteDoc;
  onCancel: () => void;
  onConfirm: (documentId: string) => Promise<void> | void;
};

/** Native dialog confirmation card for permanently deleting a document. */
export function ConfirmDelete({ doc, onCancel, onConfirm }: ConfirmDeleteProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm(doc.id);
      onCancel();
    } catch {
      setError("Could not delete the document. Please try again.");
      setBusy(false);
    }
  }

  const meta = [doc.size, doc.date].filter(Boolean).join(" · ");

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="delete-title"
      aria-describedby="delete-text"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        if (!busy) onCancel();
      }}
      onCancel={(e) => e.preventDefault()}
      className="m-auto w-[min(460px,calc(100%-32px))] animate-pop rounded-3xl bg-transparent bg-linear-160 from-[#ff5c6c] via-edge via-38% to-edge p-[1.5px] text-text shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop:bg-[#03050c]/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col items-center gap-4 rounded-[23px] bg-panel p-8 text-center">
        <span aria-hidden="true" className="relative size-16">
          <span className="absolute inset-0 animate-ripple rounded-2xl border-2 border-[#ff5c6c]" />
          <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[#35151f]">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ff8a95"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
            </svg>
          </span>
        </span>

        <h2 id="delete-title" className="mt-1 font-display text-2xl font-bold">
          Delete this document?
        </h2>

        <div className="flex w-full items-center gap-3 rounded-2xl border border-edge bg-ink px-4 py-3.5 text-left">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth="1.8"
            aria-hidden="true"
            className="shrink-0 stroke-brand-soft"
          >
            <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
          </svg>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{doc.name}</p>
            {meta && (
              <p className="mt-0.5 font-mono text-xs text-dim">{meta}</p>
            )}
          </div>
        </div>

        <p id="delete-text" className="text-sm leading-relaxed text-muted">
          The file and its processed chunks will be permanently removed. This
          action cannot be undone.
        </p>
        {error && (
          <p role="alert" className="text-sm text-amber">
            {error}
          </p>
        )}

        <div className="mt-2 flex w-full gap-3">
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onCancel}
            className="cursor-pointer h-12 flex-1 rounded-xl border border-edge text-sm font-semibold hover:border-brand disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={confirm}
            className="cursor-pointer h-12 flex-1 rounded-xl bg-[#d92d43] text-sm font-semibold text-white shadow-[0_10px_28px_rgba(217,45,67,0.4)] disabled:opacity-60"
          >
            {busy ? "Deleting…" : "Delete document"}
          </button>
        </div>
        <p className="font-mono text-[11px] text-dim">Esc to cancel</p>
      </div>
    </dialog>
  );
}
