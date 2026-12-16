import { useEffect, useRef, useState, type ReactNode } from "react";

type ConfirmActionDialogProps = {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
};

export function ConfirmActionDialog({
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmActionDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      onCancel();
    } catch {
      setError("Could not complete this action. Please try again.");
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="confirm-action-title"
      aria-describedby="confirm-action-description"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        if (!busy) onCancel();
      }}
      onCancel={(event) => event.preventDefault()}
      className="m-auto w-[min(480px,calc(100%-32px))] rounded-3xl border border-amber/30 bg-panel p-0 text-text shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop:bg-[#03050c]/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-4 p-6 sm:p-7">
        <div>
          <h2 id="confirm-action-title" className="font-display text-xl font-bold">
            {title}
          </h2>
          <div
            id="confirm-action-description"
            className="mt-3 text-sm leading-6 text-muted"
          >
            {description}
          </div>
        </div>
        {error && <p role="alert" className="text-sm text-amber">{error}</p>}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onCancel}
            className="h-11 flex-1 cursor-pointer rounded-xl border border-edge text-sm font-semibold hover:border-brand disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void confirm()}
            className="h-11 flex-1 cursor-pointer rounded-xl bg-[#d92d43] text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
