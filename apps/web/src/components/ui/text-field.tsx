import type { InputHTMLAttributes } from 'react';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function TextField({ label, id, ...props }: TextFieldProps) {
  const inputId = id ?? props.name;

  return (
    <label
      htmlFor={inputId}
      className="grid gap-2 text-sm font-medium text-slate-200 text-left"
    >
      {label}
      <input
        id={inputId}
        {...props}
        className="w-full rounded-lg border border-white/10 bg-slate-950 px-3.5 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 disabled:opacity-60"
      />
    </label>
  );
}