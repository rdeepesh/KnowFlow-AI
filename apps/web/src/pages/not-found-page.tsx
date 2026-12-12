import { Link, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "../components/ui/logo";

export function NotFoundPage() {
  const navigate = useNavigate();
  const { key } = useLocation();

  const digit =
    "font-display text-8xl font-bold leading-none text-text sm:text-9xl md:text-[240px]";

  return (
    <main className="dot-grid flex min-h-screen flex-col items-center px-6 pb-16 text-center">
      <div className="w-full max-w-7xl py-6 sm:py-7">
        <Link to="/dashboard" aria-label="KnowFlow AI home" className="inline-flex">
          <Logo />
        </Link>
      </div>

      <div
        role="img"
        aria-label="404"
        className="mt-8 flex items-center gap-2 sm:gap-5 md:mt-10 md:gap-7"
      >
        <span aria-hidden="true" className={digit}>
          4
        </span>

        <svg
          viewBox="0 0 250 250"
          aria-hidden="true"
          className="size-24 shrink-0 sm:size-32 md:size-[250px]"
        >
          <circle
            cx="125"
            cy="125"
            r="104"
            fill="none"
            strokeWidth="18"
            className="stroke-brand"
          />

          <g className="origin-center animate-orbit">
            <circle cx="125" cy="21" r="17" className="fill-mint" />
          </g>

          <g className="animate-float">
            <path
              d="M90 72h48l22 22v84H90z"
              strokeWidth="4"
              className="fill-panel stroke-brand-soft"
            />
            <path
              d="M138 72v22h22"
              fill="none"
              strokeWidth="4"
              className="stroke-brand-soft"
            />
            <path
              d="M112 118c0-18 28-18 28 0 0 12-14 12-14 24"
              fill="none"
              stroke="#fff"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle cx="126" cy="160" r="5" fill="#fff" />
          </g>
        </svg>

        <span aria-hidden="true" className={digit}>
          4
        </span>
      </div>

      <h1 className="mt-8 max-w-3xl font-display text-2xl font-bold sm:text-3xl md:mt-9 md:text-4xl">
        We searched everywhere. No matching page.
      </h1>

      <p className="mt-3 text-sm text-muted sm:text-base">
        The link may be broken, or the page has been moved.
      </p>

      <p className="mt-6 rounded-lg border border-edge bg-panel px-5 py-3 font-mono text-xs text-dim sm:text-[13px]">
        retrieval result: <span className="text-mint">0 matches</span> for this
        route
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3.5">
        <Link
          to="/dashboard"
          className="flex h-12 items-center rounded-xl bg-brand-btn px-6 font-semibold text-white transition hover:bg-brand sm:h-13 sm:px-7"
        >
          Back to dashboard
        </Link>

        {key !== "default" && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-12 rounded-xl border border-edge px-6 font-semibold transition hover:border-brand hover:bg-white/5 sm:h-13 sm:px-7"
          >
            Go to previous page
          </button>
        )}
      </div>
    </main>
  );
}