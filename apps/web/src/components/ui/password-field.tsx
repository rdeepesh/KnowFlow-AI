import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

type PasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label: string;
};

export function PasswordField({
  label,
  id,
  ...inputProps
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const inputId = id ?? inputProps.name;

  return (
    <label
      htmlFor={inputId}
      className="grid gap-2 text-sm font-semibold text-text"
    >
      {label}

      <span className="relative block">
        <input
          {...inputProps}
          id={inputId}
          type={visible ? "text" : "password"}
          className="h-12 w-full rounded-xl border border-edge bg-ink px-4 pr-12 text-sm font-normal text-text outline-none transition placeholder:text-dim/70 focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-dim transition hover:text-brand-soft"
        >
          {visible ? (
            <EyeOff size={20} aria-hidden="true" />
          ) : (
            <Eye size={20} aria-hidden="true" />
          )}
        </button>
      </span>
    </label>
  );
}