import { useEffect, useRef, useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";

type ConfirmSubject = {
  icon: ReactNode;
  title: string;
  meta?: string;
};

type ConfirmStat = {
  value: number;
  label: string;
  hint: string;
};

type ConfirmActionDialogProps = {
  title: string;
  size?: "max-w-125";
  description?: ReactNode;
  subject?: ConfirmSubject;
  stats?: ConfirmStat[];
  text?: string;
  confirmWord?: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
};

export function ConfirmActionDialog({
  title,
  size,
  description,
  subject,
  stats,
  text,
  confirmWord,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmActionDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [typedWord, setTypedWord] = useState("");
  const canConfirm =
    !busy && (!confirmWord || typedWord.trim() === confirmWord.trim());

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  async function confirm() {
    if (!canConfirm) return;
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
      onCancel={(event) => event.preventDefault()}
      className={`m-auto ${size === "max-w-125" ? "w-[min(500px,calc(100%-32px))]" : "w-[min(480px,calc(100%-32px))]"} rounded-3xl p-0 text-text shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop:bg-[#03050c]/75 backdrop:backdrop-blur-sm ${subject ? "animate-pop bg-transparent bg-linear-160 from-[#ff5c6c] via-edge via-38% to-edge p-[1.5px]" : "border border-amber/30 bg-panel"}`}
    >
      <div className={subject ? "flex flex-col items-center gap-4 rounded-[23px] bg-panel p-6 text-center sm:p-8" : "flex flex-col gap-4 p-6 sm:p-7"}>
        {subject && <span aria-hidden="true" className="relative size-16">
          <span className="absolute inset-0 animate-ripple rounded-2xl border-2 border-[#ff5c6c]" />
          <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[#35151f] text-[#ff8a95]">
            <Trash2 size={28} strokeWidth={1.8} />
          </span>
        </span>}
        <div className={subject ? "contents" : ""}>
          <h2 id="confirm-action-title" className={subject ? "mt-1 font-display text-2xl font-bold" : "font-display text-xl font-bold"}>
            {title}
          </h2>
        </div>
        {subject && (
          <div className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-edge bg-ink px-4 py-3.5 text-left">
            <span aria-hidden="true" className="shrink-0 text-brand-soft">
              {subject.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 break-words text-sm font-semibold leading-5" title={subject.title}>
                {subject.title}
              </p>
              {subject.meta && <p className="mt-1 line-clamp-2 break-words font-mono text-xs text-dim">{subject.meta}</p>}
            </div>
          </div>
        )}
        {stats && stats.length > 0 && (
          <div className="grid w-full grid-cols-2 gap-3 text-left">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-edge bg-ink p-4">
                <p className="font-display text-3xl font-bold text-[#ff8a95]">{stat.value}</p>
                <p className="mt-1 text-sm font-semibold text-text">{stat.label}</p>
                <p className="mt-1 text-xs leading-5 text-dim">{stat.hint}</p>
              </div>
            ))}
          </div>
        )}
        {(text || description) && (
          <div id="confirm-action-description" className={subject ? "text-sm leading-relaxed text-muted" : "mt-3 text-sm leading-6 text-muted"}>
            {text ?? description}
          </div>
        )}
        {confirmWord && (
          <div className="w-full text-left">
            <label htmlFor="confirm-knowledge-base-name" className="text-sm font-semibold">
              Type <span className="text-[#ff8a95]">{confirmWord}</span> to confirm
            </label>
            <input
              id="confirm-knowledge-base-name"
              value={typedWord}
              onChange={(event) => setTypedWord(event.target.value)}
              placeholder={confirmWord}
              autoComplete="off"
              disabled={busy}
              className="mt-2 h-12 w-full rounded-xl border border-edge bg-ink px-4 text-sm text-text outline-none placeholder:text-dim/60 focus:border-[#ff5c6c] focus:ring-2 focus:ring-[#ff5c6c]/20 disabled:opacity-60"
            />
          </div>
        )}
        {error && <p role="alert" className="text-sm text-amber">{error}</p>}
        <div className={subject ? "mt-2 flex w-full gap-3" : "flex gap-3 pt-1"}>
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onCancel}
            className={`${subject ? "h-12" : "h-11"} flex-1 cursor-pointer rounded-xl border border-edge text-sm font-semibold hover:border-brand disabled:opacity-50`}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => void confirm()}
            className={`${subject ? "h-12 shadow-[0_10px_28px_rgba(217,45,67,0.4)]" : "h-11"} flex-1 cursor-pointer rounded-xl bg-[#d92d43] text-sm font-semibold text-white disabled:opacity-60`}
          >
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
