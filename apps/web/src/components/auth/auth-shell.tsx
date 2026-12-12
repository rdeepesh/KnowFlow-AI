import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

const PILLS = ["Private workspace", "Grounded answers", "Source citations"];
const FILES = [
  ["notes.md", 36],
  ["handbook.txt", 119],
  ["research.md", 202],
] as const;

function Logo() {
  return (
    <Link
      to="/login"
      aria-label="KnowFlow AI"
      className="flex w-fit items-center gap-3 font-display text-2xl font-bold tracking-tight"
    >
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="12" className="fill-brand" />
        <path
          d="M11 27 20 11l9 16z"
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="11" cy="27" r="3.2" fill="white" />
        <circle cx="20" cy="11" r="3.2" className="fill-mint" />
        <circle cx="29" cy="27" r="3.2" fill="white" />
      </svg>
      <span>
        KnowFlow <span className="text-brand-soft">AI</span>
      </span>
    </Link>
  );
}

function AuthFlow() {
  return (
    <svg
      viewBox="0 0 630 290"
      aria-hidden="true"
      className="w-full max-w-2xl"
    >
      <g
        fill="none"
        strokeWidth="1.5"
        strokeDasharray="5 9"
        className="animate-flow stroke-brand"
      >
        <path d="M170 62C220 62 215 145 278 145" />
        <path d="M170 145H278" />
        <path d="M170 228C220 228 215 145 278 145" />
      </g>

      <path
        d="M352 145H410"
        fill="none"
        strokeWidth="2"
        strokeDasharray="5 9"
        className="animate-flow stroke-mint"
      />

      {FILES.map(([name, y]) => (
        <g key={name}>
          <rect
            x="10"
            y={y}
            width="160"
            height="52"
            rx="12"
            className="fill-panel stroke-edge"
          />
          <text
            x="30"
            y={y + 31}
            className="fill-muted font-mono text-[13px]"
          >
            {name}
          </text>
        </g>
      ))}

      <circle
        cx="315"
        cy="145"
        r="54"
        fill="none"
        className="animate-glow stroke-brand"
      />
      <circle cx="315" cy="145" r="37" className="fill-brand" />
      <path
        d="m315 125 5 15 15 5-15 5-5 15-5-15-15-5 15-5z"
        fill="white"
      />

      <g className="animate-float">
        <rect
          x="410"
          y="78"
          width="210"
          height="134"
          rx="16"
          className="fill-panel stroke-mint"
        />
        <text
          x="430"
          y="108"
          className="fill-mint font-mono text-[11px]"
        >
          CITED ANSWER
        </text>
        <path
          d="M430 128h168M430 144h150M430 160h110"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-muted/70"
        />
        {["S1", "S2"].map((source, index) => (
          <g key={source}>
            <rect
              x={430 + index * 42}
              y="176"
              width="34"
              height="20"
              rx="6"
              className="fill-mint/25"
            />
            <text
              x={440 + index * 42}
              y="190"
              className="fill-mint font-mono text-[11px]"
            >
              {source}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="grid min-h-screen w-full bg-ink text-text lg:grid-cols-[53%_47%]">
      <section className="dot-grid relative hidden flex-col justify-between gap-8 overflow-hidden border-r border-line bg-rail px-12 py-10 lg:flex xl:px-16 xl:py-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_65%,rgba(116,103,255,0.12),transparent_50%)]" />

        <div className="relative">
          <Logo />
        </div>

        <div className="relative flex flex-col gap-4">
          <p className="font-mono text-xs font-medium tracking-[0.2em] text-mint">
            YOUR KNOWLEDGE, CONNECTED
          </p>
          <h2 className="font-display text-4xl leading-[1.12] font-bold tracking-tight xl:text-5xl">
            Find answers in your
            <br />
            <span className="text-brand-soft">own knowledge base.</span>
          </h2>
          <p className="max-w-md text-lg leading-8 text-muted">
            Bring your documents together and ask questions across the
            information you trust.
          </p>
        </div>

        <div className="relative">
          <AuthFlow />
        </div>

        <ul className="relative flex flex-wrap gap-2.5 font-mono text-xs text-dim">
          {PILLS.map((pill) => (
            <li
              key={pill}
              className="rounded-full border border-edge px-3.5 py-2"
            >
              {pill}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_50%_50%,rgba(116,103,255,0.13),transparent_62%)] px-5 py-10">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>

        <div className="w-full max-w-xl rounded-[30px] bg-linear-150 from-brand via-line via-45% to-mint p-[1.5px]">
          <div className="rounded-[29px] bg-panel p-7 sm:p-10 xl:p-12">
            <h1 className="font-display text-3xl font-bold sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-base leading-7 text-muted">
              {description}
            </p>

            <div className="mt-8">{children}</div>

            <div className="mt-8 border-t border-line pt-5 text-sm text-muted">
              {footer}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}