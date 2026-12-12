import { useCallback, useEffect, useRef, useState } from "react";

const PING_URL = "/api/health";

export function OfflineGate({ children }: { children: React.ReactNode }) {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [checking, setChecking] = useState(false);
  const [reconnected, setReconnected] = useState(false);

  const wasOffline = useRef(!navigator.onLine);
  const toastTimer = useRef<number | undefined>(undefined);

  const checkConnection = useCallback(async () => {
    setChecking(true);

    if (!navigator.onLine) {
      wasOffline.current = true;
      setOnline(false);
      setChecking(false);
      return;
    }

    try {
      const response = await fetch(PING_URL, {
        method: "HEAD",
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });

      if (!response.ok) {
        throw new Error("Health check failed");
      }

      const justReconnected = wasOffline.current;
      wasOffline.current = false;
      setOnline(true);

      if (justReconnected) {
        setReconnected(true);
        window.clearTimeout(toastTimer.current);
        toastTimer.current = window.setTimeout(() => {
          setReconnected(false);
        }, 3000);
      }
    } catch {
      wasOffline.current = true;
      setOnline(false);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    const handleOffline = () => {
      wasOffline.current = true;
      setOnline(false);
    };

    const handleOnline = () => {
      void checkConnection();
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      window.clearTimeout(toastTimer.current);
    };
  }, [checkConnection]);

  useEffect(() => {
    if (online) return;

    const interval = window.setInterval(() => {
      void checkConnection();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [online, checkConnection]);

  return (
    <>
      <div inert={!online}>{children}</div>

      {!online && (
        <OfflineScreen
          checking={checking}
          onRetry={() => void checkConnection()}
        />
      )}

      {reconnected && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[120] -translate-x-1/2 rounded-xl border border-[#286957] bg-[#10251F] px-5 py-3 text-sm text-[#4FE3C1] shadow-2xl"
        >
          ✓ &nbsp; Back online. You can continue.
        </div>
      )}
    </>
  );
}

function OfflineScreen({
  checking,
  onRetry,
}: {
  checking: boolean;
  onRetry: () => void;
}) {
  return (
    <div
      role="alertdialog"
      aria-labelledby="offline-title"
      className="fixed inset-0 z-[100] flex min-h-screen flex-col items-center overflow-y-auto bg-[#070A14] px-5 pb-12 text-center text-[#EEF0FA]"
    >
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_40%,rgba(255,181,71,0.09),transparent_52%)]" />

      <div className="w-screen border-b border-[#5B3D1A] bg-[#392711] px-4 py-3 text-sm font-medium text-[#FFD18A]">
        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#FFB547]" />
        No internet connection. Trying to reconnect…
      </div>

      <main className="flex w-full max-w-2xl flex-1 flex-col items-center justify-center py-14">
        <ConnectionGraphic />

        <h1
          id="offline-title"
          className="mt-10 text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          You’re offline
        </h1>

        <p className="mt-4 max-w-lg text-base leading-7 text-[#A6AECB]">
          This is an internet problem, not a problem with your documents. Check
          your Wi-Fi or mobile data and we’ll reconnect automatically.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onRetry}
            className="rounded-xl bg-[#FFB547] px-6 py-3 font-semibold text-[#201605] transition hover:bg-[#FFC76E] focus:outline-none focus:ring-2 focus:ring-[#FFB547] focus:ring-offset-2 focus:ring-offset-[#070A14]"
          >
            {checking ? "Checking…" : "Try again"}
          </button>

          <span className="text-sm text-[#8F98BC]">
            Next retry in a few seconds
          </span>
        </div>
      </main>
    </div>
  );
}

function ConnectionGraphic() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Connection between your device and KnowFlow AI is interrupted"
      className="h-auto w-full max-w-md"
    >
      <line
        x1="110"
        y1="68"
        x2="185"
        y2="68"
        stroke="#FFB547"
        strokeWidth="2"
        strokeDasharray="6 8"
      />
      <line
        x1="255"
        y1="68"
        x2="330"
        y2="68"
        stroke="#7467FF"
        strokeWidth="2"
        strokeDasharray="6 8"
      />

      <rect
        x="34"
        y="25"
        width="76"
        height="76"
        rx="20"
        fill="#10182D"
        stroke="#303B60"
      />
      <rect
        x="52"
        y="43"
        width="40"
        height="29"
        rx="4"
        fill="none"
        stroke="#EEF0FA"
        strokeWidth="3"
      />
      <path
        d="M46 82h52"
        stroke="#EEF0FA"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text x="72" y="128" textAnchor="middle" fill="#A6AECB" fontSize="12">
        Your device
      </text>

      <circle
        cx="220"
        cy="68"
        r="34"
        fill="#171629"
        stroke="#FFB547"
        strokeWidth="2"
      />
      <path
        d="m207 55 13 13-13 13m26-26L220 68l13 13"
        fill="none"
        stroke="#FFB547"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="220" y="128" textAnchor="middle" fill="#FFB547" fontSize="12">
        Connection lost
      </text>

      <rect
        x="330"
        y="25"
        width="76"
        height="76"
        rx="20"
        fill="#10182D"
        stroke="#303B60"
      />
      <path
        d="M350 72h37a14 14 0 0 0 1-28 21 21 0 0 0-40 4 13 13 0 0 0 2 24Z"
        fill="none"
        stroke="#8F98BC"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <text x="368" y="128" textAnchor="middle" fill="#A6AECB" fontSize="12">
        KnowFlow AI
      </text>
    </svg>
  );
}
