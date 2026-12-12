import { useEffect, useState } from "react";

const STEPS = [
  "Embed question",
  "Search vectors",
  "Rank best chunks",
  "Write cited answer",
];

const CHUNK_CARDS = [
  { x: 70, y: 60 },
  { x: 690, y: 100 },
  { x: 660, y: 320 },
];

type RetrievalLoaderProps = {
  question?: string;
  /** Optional real progress step from the backend, from 0 to 3. */
  step?: number;
};

export function RetrievalLoader({
  question,
  step,
}: RetrievalLoaderProps) {
  const [automaticStep, setAutomaticStep] = useState(0);

  useEffect(() => {
    if (step !== undefined) return;

    const timer = window.setInterval(() => {
      setAutomaticStep((current) => Math.min(current + 1, STEPS.length - 1));
    }, 900);

    return () => window.clearInterval(timer);
  }, [step]);

  const currentStep = Math.max(
    0,
    Math.min(step ?? automaticStep, STEPS.length - 1),
  );

  return (
    <section
      role="status"
      aria-live="polite"
      className="flex w-full flex-col items-center gap-3 py-6 text-center"
    >
      {question && (
        <p className="rounded-full bg-[#262a5c] px-5 py-3 text-sm text-text">
          “{question}”
        </p>
      )}

      <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
        Searching your knowledge…
      </h2>
      <p className="text-sm text-muted">
        Finding the most relevant chunks before writing an answer.
      </p>

      <svg
        viewBox="0 0 900 430"
        aria-hidden="true"
        className="my-2 w-full max-w-3xl"
      >
        {[90, 145, 200].map((radius) => (
          <circle
            key={radius}
            cx="450"
            cy="215"
            r={radius}
            fill="none"
            className="stroke-edge"
          />
        ))}

        <g className="origin-[450px_215px] animate-orbit">
          <path
            d="M450 215 450 15A200 200 0 0 1 623 115Z"
            className="fill-brand/15"
          />
          <path
            d="M450 215 623 115"
            fill="none"
            strokeWidth="1.5"
            className="stroke-brand-soft"
          />
        </g>

        <path
          d="M450 215 190 90M450 215 720 130M450 215 690 350"
          fill="none"
          strokeWidth="1.8"
          strokeDasharray="5 9"
          className="animate-flow stroke-mint"
        />

        {CHUNK_CARDS.map(({ x, y }, index) => (
          <g key={`${x}-${y}`}>
            <rect
              x={x}
              y={y}
              width="150"
              height="62"
              rx="12"
              className="fill-panel stroke-mint"
            />
            <text
              x={x + 18}
              y={y + 24}
              className="fill-mint font-mono text-[12px]"
            >
              Chunk {index + 1}
            </text>
            <path
              d={`M${x + 18} ${y + 38}h76M${x + 18} ${y + 48}h108`}
              strokeWidth="2"
              className="stroke-mint/40"
            />
          </g>
        ))}

        <circle
          cx="450"
          cy="215"
          r="62"
          fill="none"
          strokeWidth="2"
          className="animate-glow stroke-brand"
        />
        <circle cx="450" cy="215" r="44" className="fill-brand" />
        <path
          d="m450 192 6 17 17 6-17 6-6 17-6-17-17-6 17-6z"
          fill="#fff"
        />
      </svg>

      <ol className="grid w-full max-w-4xl grid-cols-2 gap-3 text-left md:grid-cols-4">
        {STEPS.map((label, index) => {
          const state =
            index < currentStep
              ? "done"
              : index === currentStep
                ? "active"
                : "next";

          const cardStyle =
            state === "done"
              ? "border-mint/35 bg-panel"
              : state === "active"
                ? "border-brand bg-brand/10"
                : "border-line bg-panel text-dim";

          const stateText =
            state === "done"
              ? "text-mint"
              : state === "active"
                ? "text-brand-soft"
                : "text-dim";

          return (
            <li
              key={label}
              className={`relative overflow-hidden rounded-xl border p-3.5 sm:p-4 ${cardStyle}`}
            >
              <p className={`font-mono text-[10px] font-medium ${stateText}`}>
                {state === "done"
                  ? "✓ DONE"
                  : state === "active"
                    ? "IN PROGRESS"
                    : "NEXT"}
              </p>
              <p className="mt-2 text-xs font-semibold sm:text-sm">
                {label}
              </p>

              {state === "active" && (
                <span className="absolute bottom-0 left-0 h-0.5 w-2/5 animate-sweep bg-brand-soft" />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}