import type { ReactNode } from 'react';

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="grid min-h-screen w-full overflow-hidden bg-slate-950 text-white lg:grid-cols-2">
      <section className="relative hidden overflow-hidden border-r border-white/10 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.3),_transparent_45%)]" />

        <a href="/login" className="relative text-xl font-semibold tracking-tight">
          KnowFlow<span className="text-indigo-400"> AI</span>
        </a>

        <div className="relative max-w-lg">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-indigo-300">
            Your knowledge, connected
          </p>
          <h1 className="text-5xl font-semibold leading-tight">
            Find answers in your own knowledge base.
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-300">
            Bring your documents together and ask questions across the
            information you trust.
          </p>
        </div>

        <p className="relative text-sm text-slate-500">
          Private workspace · Grounded answers · Source citations
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <a
            href="/login"
            className="mb-10 block text-xl font-semibold tracking-tight lg:hidden"
          >
            KnowFlow<span className="text-indigo-400"> AI</span>
          </a>

          <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-7 shadow-2xl shadow-black/20 sm:p-9">
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {description}
            </p>

            <div className="mt-8">{children}</div>

            <div className="mt-6 border-t border-white/10 pt-5 text-sm text-slate-400">
              {footer}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}