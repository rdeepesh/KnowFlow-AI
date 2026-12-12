export function Logo() {
  return (
    <div className="flex items-center gap-3 font-display text-xl font-bold">
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="30" height="30" rx="9" className="fill-brand" />
        <path
          d="M8 20 15 8l7 12z"
          fill="none"
          stroke="#fff"
          strokeWidth="1.8"
        />
        <circle cx="8" cy="20" r="2.6" fill="#fff" />
        <circle cx="15" cy="8" r="2.6" className="fill-mint" />
        <circle cx="22" cy="20" r="2.6" fill="#fff" />
      </svg>

      <span>
        KnowFlow <span className="text-brand-soft">AI</span>
      </span>
    </div>
  );
}