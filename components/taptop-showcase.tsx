"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Laptop, Smartphone, Tablet } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { DuoViewId, TapTopDeviceId } from "./taptop-3d-viewer";

const TapTop3DViewer = dynamic(
  () => import("./taptop-3d-viewer").then((mod) => mod.TapTop3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] w-full items-center justify-center sm:h-[470px]">
        <div className="flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#121826]/90 px-4 py-2 text-xs text-[#9AA4B2]">
          <span className="h-2 w-2 rounded-full bg-[#F5B83D] motion-safe:animate-pulse" />
          <span className="taptop-mono">Loading 3D device…</span>
        </div>
      </div>
    ),
  },
);

const DEVICES: {
  id: TapTopDeviceId;
  label: string;
  caption: string;
  icon: typeof Laptop;
}[] = [
  {
    id: "iphone-duo",
    label: "iPhone Duo",
    caption: "Mac screen above the fold with a keyboard below — or folded shut on the cover display",
    icon: Laptop,
  },
  {
    id: "iphone-18-pro",
    label: "iPhone 18 Pro",
    caption: "Mac display resized for your phone so text stays readable",
    icon: Smartphone,
  },
  {
    id: "ipad",
    label: "iPad",
    caption: "Full-width Mac display with on-screen keyboard",
    icon: Tablet,
  },
];

const DUO_VIEWS: { id: DuoViewId; label: string }[] = [
  { id: "laptop", label: "Laptop mode" },
  { id: "flat", label: "Unfolded" },
  { id: "closed", label: "Closed" },
];

// Time spent on each Duo view while auto-cycling, and idle time before resuming after user input.
const AUTO_CYCLE_MS = 4500;
const IDLE_RESUME_MS = 25_000;

export function TapTopShowcase() {
  const [device, setDevice] = useState<TapTopDeviceId>("iphone-duo");
  const [duoView, setDuoView] = useState<DuoViewId>("laptop");
  const [autoPaused, setAutoPaused] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);
  const reduceMotion = useReducedMotion();

  const pauseAutoCycle = useCallback(() => {
    setAutoPaused(true);
    setInteractionTick((n) => n + 1);
  }, []);

  // After a long idle period on iPhone Duo, gently resume cycling through the Duo views.
  useEffect(() => {
    if (!autoPaused || device !== "iphone-duo" || reduceMotion) return;
    const resumeTimer = window.setTimeout(() => {
      setAutoPaused(false);
    }, IDLE_RESUME_MS);
    return () => window.clearTimeout(resumeTimer);
  }, [autoPaused, interactionTick, device, reduceMotion]);

  // Auto-cycle through Laptop mode → Unfolded → Closed while untouched on iPhone Duo.
  useEffect(() => {
    if (autoPaused || device !== "iphone-duo" || reduceMotion) return;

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
  }, [autoPaused, device, reduceMotion]);

  const handleSelectDevice = (next: TapTopDeviceId) => {
    setDevice(next);
    pauseAutoCycle();
  };

  const handleSelectDuoView = (next: DuoViewId) => {
    setDuoView(next);
    pauseAutoCycle();
  };

  const activeDevice = DEVICES.find((d) => d.id === device) ?? DEVICES[0];

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Frameless transparent 3D stage */}
      <div className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 50% at 50% 50%, rgba(91, 157, 255, 0.12) 0%, rgba(245, 184, 61, 0.05) 42%, rgba(10, 15, 24, 0) 75%)",
          }}
        />
        <TapTop3DViewer device={device} duoView={duoView} onInteract={pauseAutoCycle} />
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

        <p className="text-center text-xs text-[#6B7686] sm:text-sm">{activeDevice.caption}</p>
      </div>
    </div>
  );
}
