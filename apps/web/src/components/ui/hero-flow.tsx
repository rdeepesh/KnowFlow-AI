export function HeroFlow() {
  return (
    <svg
      viewBox="0 0 460 230"
      role="img"
      aria-label="Documents flow into an AI core and return as an answer"
      className="hidden w-[420px] shrink-0 lg:block xl:w-[460px]"
    >
      <g
        fill="none"
        strokeWidth="1.5"
        strokeDasharray="4 8"
        className="animate-flow stroke-brand"
      >
        <path d="M70 45C150 45 160 115 230 115" />
        <path d="M70 115H230" />
        <path d="M70 185C150 185 160 115 230 115" />
      </g>

      <path
        d="M230 115H380"
        fill="none"
        strokeWidth="2"
        strokeDasharray="4 8"
        className="animate-flow stroke-mint"
      />

      {[22, 92, 162].map((y) => (
        <g key={y}>
          <rect
            x="24"
            y={y}
            width="46"
            height="46"
            rx="10"
            className="fill-panel stroke-edge"
          />
          <path
            d={`M36 ${y + 15}h22M36 ${y + 23}h22M36 ${y + 31}h14`}
            strokeWidth="2"
            className="stroke-dim"
          />
        </g>
      ))}

      <circle
        cx="230"
        cy="115"
        r="54"
        fill="none"
        className="animate-glow stroke-brand"
      />
      <circle cx="230" cy="115" r="38" className="fill-brand" />
      <path
        d="m230 95 5 15 15 5-15 5-5 15-5-15-15-5 15-5z"
        fill="#fff"
      />

      <g className="animate-float">
        <rect
          x="348"
          y="78"
          width="100"
          height="74"
          rx="14"
          className="fill-panel stroke-mint"
        />
        <path
          d="M364 98h68M364 110h52"
          strokeWidth="3"
          className="stroke-text"
        />
        <rect
          x="364"
          y="124"
          width="28"
          height="16"
          rx="5"
          className="fill-mint/25"
        />
        <rect
          x="398"
          y="124"
          width="28"
          height="16"
          rx="5"
          className="fill-mint/25"
        />
      </g>
    </svg>
  );
}