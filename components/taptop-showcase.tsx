"use client";

import { motion } from "framer-motion";
import { FlipHorizontal2, Laptop, RotateCcw, Smartphone, Tablet } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import type { DuoPosture, DuoSide, TapTopDeviceId } from "./taptop-3d-viewer";

const TapTop3DViewer = dynamic(
  () => import("./taptop-3d-viewer").then((mod) => mod.TapTop3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] w-full items-center justify-center sm:h-[460px]">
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
    caption: "Laptop mode above the fold, keyboard below — or fold shut to use the cover screen",
    icon: Laptop,
  },
  {
    id: "iphone-18-pro",
    label: "iPhone 18 Pro",
    caption: "Mac display resized for your phone so text stays readable",
    icon: Smartphone,
  },
  {
    id: "ipad-mini",
    label: "iPad mini",
    caption: "Full-width Mac display with on-screen keyboard",
    icon: Tablet,
  },
];

const POSTURES: { id: DuoPosture; label: string; angle: number }[] = [
  { id: "closed", label: "Folded", angle: 0 },
  { id: "laptop", label: "Laptop mode", angle: 112 },
  { id: "flat", label: "Unfolded", angle: 180 },
];

export function TapTopShowcase() {
  const [device, setDevice] = useState<TapTopDeviceId>("iphone-duo");
  const [posture, setPosture] = useState<DuoPosture>("laptop");
  const [side, setSide] = useState<DuoSide>("inside");
  const [foldAngle, setFoldAngle] = useState<number>(112);
  const [orbited, setOrbited] = useState(false);
  const [resetToken, setResetToken] = useState(0);

  const handleOrbitedChange = useCallback((value: boolean) => {
    setOrbited(value);
  }, []);

  const selectPosture = (next: DuoPosture) => {
    const preset = POSTURES.find((p) => p.id === next)!;
    setPosture(next);
    setFoldAngle(preset.angle);
    // Folding shut automatically turns to the outside cover display; opening shows inside.
    setSide(next === "closed" ? "outside" : "inside");
  };

  const selectSide = (next: DuoSide) => {
    setSide(next);
    if (next === "inside" && foldAngle < 45) {
      setPosture("laptop");
      setFoldAngle(112);
    }
  };

  const handleAngleSlider = (nextAngle: number) => {
    setFoldAngle(nextAngle);
    if (nextAngle <= 15) {
      setPosture("closed");
      setSide("outside");
    } else if (nextAngle >= 165) {
      setPosture("flat");
    } else {
      setPosture("laptop");
    }
  };

  const activeDevice = DEVICES.find((d) => d.id === device) ?? DEVICES[0];

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* 3D stage */}
      <div className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-gradient-to-b from-[#11192A]/90 via-[#0C121F]/95 to-[#0A0F18] shadow-[0_32px_90px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]">
        {/* Subtle studio radial backdrop behind the 3D hardware */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 55% at 50% 45%, rgba(91, 157, 255, 0.14) 0%, rgba(245, 184, 61, 0.06) 45%, rgba(10, 15, 24, 0) 100%)",
          }}
        />

        {/* Top-left subtle status tag & top-right Reset view */}
        <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
          <span className="taptop-mono rounded-full border border-white/[0.08] bg-[#0A0F18]/75 px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-[#9AA4B2] backdrop-blur-md">
            {device === "iphone-duo"
              ? `${side === "outside" ? "Cover display" : "Inner display"} · ${Math.round(foldAngle)}°`
              : activeDevice.label}
          </span>

          {orbited ? (
            <button
              type="button"
              onClick={() => setResetToken((n) => n + 1)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#121826]/90 px-3 py-1 text-xs font-medium text-[#F2F5FA] backdrop-blur-md transition hover:border-white/[0.28]"
              data-cuelume-press="tick"
            >
              <RotateCcw className="h-3 w-3 text-[#F5B83D]" aria-hidden />
              Reset view
            </button>
          ) : (
            <span className="taptop-mono hidden rounded-full border border-white/[0.06] bg-[#0A0F18]/60 px-3 py-1 text-[10px] text-[#6B7686] backdrop-blur-md sm:inline">
              Drag to orbit 3D
            </span>
          )}
        </div>

        <TapTop3DViewer
          device={device}
          posture={posture}
          side={side}
          foldAngle={foldAngle}
          resetToken={resetToken}
          onOrbitedChange={handleOrbitedChange}
        />
      </div>

      {/* Controls */}
      <div className="mt-5 flex flex-col items-center gap-3.5">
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
                onClick={() => setDevice(item.id)}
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

        {/* Duo fold & inside/outside screen controls */}
        {device === "iphone-duo" ? (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <div
              role="group"
              aria-label="Fold posture"
              className="inline-flex rounded-xl border border-white/[0.08] bg-[#121826] p-1"
            >
              {POSTURES.map((item) => {
                const active = posture === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectPosture(item.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-[#232D3F] text-[#F2F5FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                        : "text-[#9AA4B2] hover:text-[#F2F5FA]"
                    }`}
                    data-cuelume-press="tick"
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Active screen"
              className="inline-flex rounded-xl border border-white/[0.08] bg-[#121826] p-1"
            >
              <button
                type="button"
                aria-pressed={side === "inside"}
                onClick={() => selectSide("inside")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  side === "inside"
                    ? "bg-[#232D3F] text-[#F2F5FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                    : "text-[#9AA4B2] hover:text-[#F2F5FA]"
                }`}
                data-cuelume-press="tick"
              >
                Inside screen
              </button>
              <button
                type="button"
                aria-pressed={side === "outside"}
                onClick={() => selectSide("outside")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  side === "outside"
                    ? "bg-[#232D3F] text-[#F2F5FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                    : "text-[#9AA4B2] hover:text-[#F2F5FA]"
                }`}
                data-cuelume-press="tick"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5 text-[#F5B83D]" aria-hidden />
                Outside screen
              </button>
            </div>

            <label className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#121826] px-3 py-1.5 text-xs text-[#9AA4B2]">
              <span className="taptop-mono text-[10px] uppercase tracking-[0.1em]">Hinge</span>
              <input
                type="range"
                min={0}
                max={180}
                step={1}
                value={Math.round(foldAngle)}
                onChange={(event) => handleAngleSlider(Number(event.target.value))}
                aria-label="Hinge angle"
                className="h-1.5 w-24 cursor-pointer accent-[#F5B83D]"
              />
            </label>
          </div>
        ) : null}

        <p className="text-center text-xs text-[#6B7686] sm:text-sm">{activeDevice.caption}</p>
      </div>
    </div>
  );
}
