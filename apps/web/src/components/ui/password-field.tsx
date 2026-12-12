import { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type PasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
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
      className="grid gap-2 text-sm font-medium text-slate-200"
    >
      {label}

      <span className="relative block">
        <input
          {...inputProps}
          id={inputId}
          type={visible ? 'text' : 'password'}
          className="w-full rounded-lg border border-white/10 bg-slate-950 px-3.5 py-3 pr-12 text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 disabled:opacity-60"
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-400 transition hover:text-indigo-300"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </label>
  );
}