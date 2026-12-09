"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Laptop, Smartphone, Tablet } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { DuoViewId, TapTopDeviceId } from "./taptop-3d-viewer";

const TapTop3DViewer = dynamic(
  () => import("./taptop-3d-viewer").then((mod) => mod.TapTop3DViewer),
  { ssr: false },
);

const POSTER_META: Record<TapTopDeviceId, { src: string; alt: string }> = {
  "iphone-duo": {
    src: "/models/taptop/iphone-duo-poster.webp",
    alt: "TapTop running on iPhone Duo in laptop mode",
  },
  "iphone-18-pro": {
    src: "/models/taptop/iphone-18-pro-poster.webp",
    alt: "TapTop running on iPhone 18 Pro",
  },
  ipad: {
    src: "/models/taptop/ipad-poster.webp",
    alt: "TapTop running on iPad",
  },
};

const DEVICES: {
  id: TapTopDeviceId;
  label: string;
  icon: typeof Laptop;
}[] = [
  { id: "iphone-duo", label: "iPhone Duo", icon: Laptop },
  { id: "iphone-18-pro", label: "iPhone 18 Pro", icon: Smartphone },
  { id: "ipad", label: "iPad", icon: Tablet },
];

const DUO_VIEWS: { id: DuoViewId; label: string }[] = [
  { id: "laptop", label: "Laptop mode" },
  { id: "flat", label: "Unfolded" },
  { id: "closed", label: "Closed" },
];

// Time spent on each Duo view while auto-cycling, and idle time before resuming after user input.
const AUTO_CYCLE_MS = 2500;
const IDLE_RESUME_MS = 25_000;

export function TapTopShowcase() {
  const [device, setDevice] = useState<TapTopDeviceId>("iphone-duo");
  const [duoView, setDuoView] = useState<DuoViewId>("laptop");
  const [liveReady, setLiveReady] = useState(false);
  const [showPoster, setShowPoster] = useState(true);
  const [autoPaused, setAutoPaused] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);
  const reduceMotion = useReducedMotion();

  // Warm the browser image cache for the two secondary ~25 KB posters so early device switches
  // display immediately with zero blank frame even before the background GLB preload finishes.
  useEffect(() => {
    for (const id of ["iphone-18-pro", "ipad"] as const) {
      const img = new window.Image();
      img.src = POSTER_META[id].src;
    }
  }, []);

  const pauseAutoCycle = useCallback(() => {
    setAutoPaused(true);
    setInteractionTick((n) => n + 1);
  }, []);

  const handleFirstFrame = useCallback(() => {
    setLiveReady(true);
  }, []);

  const handlePosterNeeded = useCallback((needed: boolean) => {
    setShowPoster(needed);
  }, []);

  // After a long idle period on iPhone Duo, gently resume cycling through the Duo views.
  useEffect(() => {
    if (!liveReady || !autoPaused || device !== "iphone-duo" || reduceMotion) return;
    const resumeTimer = window.setTimeout(() => {
      setAutoPaused(false);
    }, IDLE_RESUME_MS);
    return () => window.clearTimeout(resumeTimer);
  }, [liveReady, autoPaused, interactionTick, device, reduceMotion]);

  // Auto-cycle through Laptop mode → Unfolded → Closed once live 3D is ready on iPhone Duo.
  useEffect(() => {
    if (!liveReady || autoPaused || device !== "iphone-duo" || reduceMotion) return;

    let intervalId: number | null = null;
    const start = () => {
      if (intervalId !== null || document.visibilityState !== "visible") return;
      intervalId = window.setInterval(() => {
        setDuoView((current) => {
          const index = DUO_VIEWS.findIndex((view) => view.id === current);
          return DUO_VIEWS[(index + 1) % DUO_VIEWS.length]!.id;
        });
      }, AUTO_CYCLE_MS);
    };
    const stop = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };

    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [liveReady, autoPaused, device, reduceMotion]);

  const handleSelectDevice = (next: TapTopDeviceId) => {
    setDevice(next);
    pauseAutoCycle();
  };

  const handleSelectDuoView = (next: DuoViewId) => {
    setDuoView(next);
    pauseAutoCycle();
  };

  const activePoster = POSTER_META[device];

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Frameless transparent 3D stage with seamless per-device static poster handoff */}
      <div className="relative h-[320px] w-full sm:h-[380px] lg:h-[430px]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 50% at 50% 50%, rgba(91, 157, 255, 0.12) 0%, rgba(245, 184, 61, 0.05) 42%, rgba(10, 15, 24, 0) 75%)",
          }}
        />

        {showPoster ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={activePoster.src}
            src={activePoster.src}
            alt={activePoster.alt}
            width={920}
            height={920}
            fetchPriority={device === "iphone-duo" ? "high" : "auto"}
            decoding="sync"
            className="pointer-events-none absolute inset-0 mx-auto h-full w-auto max-w-full select-none object-contain"
          />
        ) : null}

        <TapTop3DViewer
          device={device}
          duoView={duoView}
          onInteract={pauseAutoCycle}
          onFirstFrame={handleFirstFrame}
          onPosterNeeded={handlePosterNeeded}
        />
      </div>

      {/* Controls */}
      <div className="mt-2 flex flex-col items-center gap-3">
        {/* Device selector */}
        <div
          role="tablist"
          aria-label="Choose device"
          className="inline-flex flex-wrap justify-center rounded-full border border-white/[0.1] bg-[#121826] p-1"
        >
          {DEVICES.map((item) => {
            const selected = item.id === device;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => handleSelectDevice(item.id)}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:px-4 sm:text-sm ${
                  selected ? "text-[#0A0F18]" : "text-[#9AA4B2] hover:text-[#F2F5FA]"
                }`}
                data-cuelume-press="tick"
              >
                {selected ? (
                  <motion.span
                    layoutId="taptop-device-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#F5B83D]"
                  />
                ) : null}
                <Icon className="relative h-3.5 w-3.5" aria-hidden />
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Predetermined iPhone Duo views */}
        {device === "iphone-duo" ? (
          <div
            role="group"
            aria-label="iPhone Duo view"
            className="inline-flex rounded-full border border-white/[0.08] bg-[#121826]/90 p-1"
          >
            {DUO_VIEWS.map((view) => {
              const active = duoView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectDuoView(view.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active ? "text-[#F2F5FA]" : "text-[#9AA4B2] hover:text-[#F2F5FA]"
                  }`}
                  data-cuelume-press="tick"
                >
                  {active ? (
                    <motion.span
                      layoutId="taptop-duo-view-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#232D3F] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                    />
                  ) : null}
                  <span className="relative">{view.label}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
