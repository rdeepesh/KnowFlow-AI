import { useMemo, useSyncExternalStore } from "react";
import Particles from "@tsparticles/react";
import type { ISourceOptions } from "@tsparticles/engine";

const motionPreference = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionPreference);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia(motionPreference).matches;
}

export function AINetworkBackground() {
  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    () => false,
  );

  const options = useMemo<ISourceOptions>(
    () => ({
      fullScreen: { enable: false },
      fpsLimit: 50,
      detectRetina: true,
      pauseOnBlur: true,
      pauseOnOutsideViewport: true,
      particles: {
        number: {
          value: 38,
          density: { enable: true, width: 900, height: 480 },
        },
        color: { value: ["#a5b4fc", "#818cf8", "#67e8f9"] },
        opacity: { value: { min: 0.14, max: 0.42 } },
        size: { value: { min: 1, max: 2.6 } },
        links: {
          enable: true,
          distance: 145,
          color: "#818cf8",
          opacity: 0.16,
          width: 1,
        },
        move: {
          enable: !reduceMotion,
          speed: 0.38,
          direction: "none",
          random: true,
          straight: false,
          outModes: { default: "out" },
        },
      },
      interactivity: {
        detectsOn: "canvas",
        events: {
          onHover: { enable: !reduceMotion, mode: "grab" },
          onClick: { enable: false },
        },
        modes: {
          grab: { distance: 155, links: { opacity: 0.38 } },
        },
      },
    }),
    [reduceMotion],
  );

  return (
    <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_24%_18%,rgba(99,102,241,0.13),transparent_55%),radial-gradient(ellipse_at_78%_8%,rgba(34,211,238,0.07),transparent_48%)]" />
      <Particles
        id="dashboard-ai-particles"
        className="absolute inset-0"
        options={options}
      />
    </div>
  );
}