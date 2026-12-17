"use client";

import { Box, Eye, EyeOff, Grid3x3, Layers, Move, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import type { CadLayoutMode, CadPartId, CadViewId } from "./abracad-3d-viewer";

const AbraCAD3DViewer = dynamic(
  () => import("./abracad-3d-viewer").then((mod) => mod.AbraCAD3DViewer),
  { ssr: false },
);

const VIEWS: { id: CadViewId; label: string }[] = [
  { id: "iso", label: "ISO" },
  { id: "front", label: "Front" },
  { id: "right", label: "Right" },
  { id: "top", label: "Top" },
];

type PromptPreset = {
  id: string;
  prompt: string;
  tag: string;
  widthMm: number;
  heightMm: number;
  explode: number;
  layoutMode: CadLayoutMode;
  cameraView: CadViewId;
};

const PROMPT_PRESETS: PromptPreset[] = [
  {
    id: "dock",
    prompt: "Desk clamp enclosure, 84 mm wide, M4 corner bosses",
    tag: "Initial build",
    widthMm: 84,
    heightMm: 34,
    explode: 0,
    layoutMode: "assembly",
    cameraView: "iso",
  },
  {
    id: "widen",
    prompt: "Widen enclosure to 112 mm and raise walls to 46 mm",
    tag: "Parametric edit",
    widthMm: 112,
    heightMm: 46,
    explode: 0,
    layoutMode: "assembly",
    cameraView: "iso",
  },
  {
    id: "explode",
    prompt: "Explode assembly to inspect lid fit & M4 clearances",
    tag: "Fit check",
    widthMm: 92,
    heightMm: 36,
    explode: 0.85,
    layoutMode: "assembly",
    cameraView: "iso",
  },
  {
    id: "plate",
    prompt: "Arrange printable parts flat on H3C build plate",
    tag: "Print layout",
    widthMm: 84,
    heightMm: 34,
    explode: 0,
    layoutMode: "print",
    cameraView: "iso",
  },
];

const PARTS: {
  id: CadPartId;
  name: string;
  swatch: string;
  meta: string;
  bomOnly?: boolean;
}[] = [
  { id: "base", name: "Base Chassis", swatch: "#2563EB", meta: "PLA · Shell" },
  { id: "lid", name: "Top Faceplate", swatch: "#E2E8F0", meta: "PLA · 6 mm" },
  { id: "clamp", name: "Retaining Saddle", swatch: "#D94826", meta: "PETG · Clip" },
  { id: "bolts", name: "M4×12 Socket Bolt ×4", swatch: "#94A3B8", meta: "McMaster", bomOnly: true },
];

export function AbraCADShowcase() {
  const [activePreset, setActivePreset] = useState<string>("dock");
  const [widthMm, setWidthMm] = useState(84);
  const [heightMm, setHeightMm] = useState(34);
  const [explode, setExplode] = useState(0);
  const [layoutMode, setLayoutMode] = useState<CadLayoutMode>("assembly");
  const [cameraView, setCameraView] = useState<CadViewId>("iso");
  const [hiddenParts, setHiddenParts] = useState<Record<CadPartId, boolean>>({
    base: false,
    lid: false,
    clamp: false,
    bolts: false,
  });
  const [viewerReady, setViewerReady] = useState(false);

  const handleReady = useCallback(() => {
    setViewerReady(true);
  }, []);

  const applyPreset = (preset: PromptPreset) => {
    setActivePreset(preset.id);
    setWidthMm(preset.widthMm);
    setHeightMm(preset.heightMm);
    setExplode(preset.explode);
    setLayoutMode(preset.layoutMode);
    setCameraView(preset.cameraView);
  };

  const togglePart = (partId: CadPartId) => {
    setHiddenParts((prev) => ({ ...prev, [partId]: !prev[partId] }));
  };

  const totalHeightMm = heightMm + 6 + 14;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#C6D1E0] bg-[#0E131C] text-[#F1F5F9] shadow-[0_24px_60px_rgba(15,23,42,0.16)]">
      {/* Studio top titlebar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#131A26] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <span className="abracad-mono text-xs font-medium text-[#E2E8F0]">
            modular-dock.abracad
          </span>
          <span className="abracad-mono hidden items-center gap-1.5 rounded border border-[#3B82F6]/30 bg-[#1D4ED8]/20 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#93C5FD] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
            Sculta WASM · Local
          </span>
        </div>

        {/* Assembly vs Print Layout toggle */}
        <div
          role="group"
          aria-label="Viewport mode"
          className="inline-flex rounded-lg border border-white/[0.1] bg-[#0B1018] p-0.5"
        >
          <button
            type="button"
            aria-pressed={layoutMode === "assembly"}
            onClick={() => {
              setLayoutMode("assembly");
              setActivePreset("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              layoutMode === "assembly"
                ? "bg-[#2563EB] text-white"
                : "text-[#94A3B8] hover:text-white"
            }`}
            data-cuelume-press="tick"
          >
            <Box className="h-3.5 w-3.5" aria-hidden />
            Assembly
          </button>
          <button
            type="button"
            aria-pressed={layoutMode === "print"}
            onClick={() => {
              setLayoutMode("print");
              setExplode(0);
              setActivePreset("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              layoutMode === "print"
                ? "bg-[#D94826] text-white"
                : "text-[#94A3B8] hover:text-white"
            }`}
            data-cuelume-press="tick"
          >
            <Grid3x3 className="h-3.5 w-3.5" aria-hidden />
            Print Layout
          </button>
        </div>
      </div>

      {/* Main studio split: 3D CAD Viewport + Parametric Inspector */}
      <div className="grid lg:grid-cols-12">
        {/* Live 3D CAD Viewport */}
        <div className="abracad-viewport-grid relative h-[330px] border-b border-white/[0.08] sm:h-[400px] lg:col-span-7 lg:h-[470px] lg:border-b-0 lg:border-r">
          {/* Orthographic SVG fallback before WebGL paints (or if WebGL unavailable) */}
          {!viewerReady ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center p-8"
            >
              <svg viewBox="0 0 320 220" className="h-full max-h-[240px] w-auto opacity-85">
                <polygon
                  points="160,36 252,88 160,140 68,88"
                  fill="#1E3A8A"
                  fillOpacity="0.45"
                  stroke="#60A5FA"
                  strokeWidth="1.5"
                />
                <polygon
                  points="68,88 160,140 160,188 68,136"
                  fill="#2563EB"
                  fillOpacity="0.55"
                  stroke="#93C5FD"
                  strokeWidth="1.5"
                />
                <polygon
                  points="252,88 160,140 160,188 252,136"
                  fill="#172554"
                  fillOpacity="0.65"
                  stroke="#60A5FA"
                  strokeWidth="1.5"
                />
                <polygon
                  points="160,24 218,57 160,90 102,57"
                  fill="#D94826"
                  fillOpacity="0.7"
                  stroke="#FDBA74"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          ) : null}

          <AbraCAD3DViewer
            widthMm={widthMm}
            heightMm={heightMm}
            explode={explode}
            layoutMode={layoutMode}
            cameraView={cameraView}
            hiddenParts={hiddenParts}
            onReady={handleReady}
          />

          {/* Top-left CAD dimension readout */}
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            <span className="abracad-mono rounded border border-white/[0.12] bg-[#0B1018]/85 px-2.5 py-1 text-[11px] text-[#E2E8F0] backdrop-blur-sm">
              {widthMm} × 58 × {totalHeightMm} mm
            </span>
            {layoutMode === "print" ? (
              <span className="abracad-mono rounded border border-[#D94826]/40 bg-[#D94826]/20 px-2 py-1 text-[11px] text-[#FDBA74] backdrop-blur-sm">
                Plate 1 · H3C 330 × 320 mm
              </span>
            ) : (
              <span className="abracad-mono hidden rounded border border-white/[0.08] bg-[#0B1018]/80 px-2 py-1 text-[11px] text-[#94A3B8] backdrop-blur-sm sm:inline">
                Drag to orbit
              </span>
            )}
          </div>

          {/* Bottom-left 4-view camera switcher */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#0B1018]/85 p-1 backdrop-blur-sm">
            {VIEWS.map((view) => {
              const active = cameraView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCameraView(view.id)}
                  className={`abracad-mono rounded px-2 py-1 text-[11px] font-medium transition ${
                    active
                      ? "bg-white/[0.16] text-white"
                      : "text-[#94A3B8] hover:bg-white/[0.06] hover:text-white"
                  }`}
                  data-cuelume-press="tick"
                >
                  {view.label}
                </button>
              );
            })}
          </div>

          {/* Bottom-right hint */}
          <div className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1.5 rounded border border-white/[0.08] bg-[#0B1018]/80 px-2.5 py-1 text-[11px] text-[#94A3B8] backdrop-blur-sm sm:flex">
            <Move className="h-3 w-3 text-[#60A5FA]" aria-hidden />
            <span className="abracad-mono">Interactive 3D</span>
          </div>
        </div>

        {/* Right studio inspector: Prompts + Sliders + Assembly layers */}
        <div className="flex flex-col justify-between gap-5 bg-[#121824] p-4 sm:p-5 lg:col-span-5">
          {/* Prompt presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="abracad-mono flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                <Sparkles className="h-3 w-3" aria-hidden />
                Try a plain-English prompt
              </span>
              <span className="abracad-mono text-[10px] text-[#64748B]">Click to preview</span>
            </div>

            <div className="grid gap-1.5">
              {PROMPT_PRESETS.map((preset) => {
                const selected = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`group flex items-start justify-between gap-2.5 rounded-lg border px-3 py-2 text-left transition ${
                      selected
                        ? "border-[#3B82F6]/70 bg-[#1D4ED8]/20 text-white"
                        : "border-white/[0.07] bg-[#0C111B] text-[#CBD5E1] hover:border-white/[0.18] hover:bg-[#161E2E]"
                    }`}
                    data-cuelume-press="tick"
                  >
                    <span className="text-xs leading-snug">&ldquo;{preset.prompt}&rdquo;</span>
                    <span
                      className={`abracad-mono shrink-0 rounded px-1.5 py-0.5 text-[10px] ${
                        selected
                          ? "bg-[#2563EB] text-white"
                          : "bg-white/[0.06] text-[#94A3B8] group-hover:text-[#E2E8F0]"
                      }`}
                    >
                      {preset.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Parametric Sliders */}
          <div className="space-y-3 border-t border-white/[0.08] pt-4">
            <span className="abracad-mono block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
              Parametric dimensions
            </span>

            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-xs">
                <span className="text-[#CBD5E1]">Chassis width</span>
                <span className="abracad-mono font-medium text-[#60A5FA]">{widthMm} mm</span>
              </span>
              <input
                type="range"
                min={64}
                max={116}
                step={2}
                value={widthMm}
                onChange={(e) => {
                  setWidthMm(Number(e.target.value));
                  setActivePreset("");
                }}
                className="abracad-slider"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-xs">
                <span className="text-[#CBD5E1]">Wall height</span>
                <span className="abracad-mono font-medium text-[#60A5FA]">{heightMm} mm</span>
              </span>
              <input
                type="range"
                min={24}
                max={52}
                step={2}
                value={heightMm}
                onChange={(e) => {
                  setHeightMm(Number(e.target.value));
                  setActivePreset("");
                }}
                className="abracad-slider"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-xs">
                <span className="text-[#CBD5E1]">Exploded view</span>
                <span className="abracad-mono font-medium text-[#FDBA74]">
                  {Math.round((layoutMode === "print" ? 0 : explode) * 100)}%
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round((layoutMode === "print" ? 0 : explode) * 100)}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  if (layoutMode === "print" && val > 0) setLayoutMode("assembly");
                  setExplode(val);
                  setActivePreset("");
                }}
                className="abracad-slider"
              />
            </label>
          </div>

          {/* Assembly layers list */}
          <div className="space-y-2 border-t border-white/[0.08] pt-4">
            <div className="flex items-center justify-between">
              <span className="abracad-mono flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
                <Layers className="h-3 w-3" aria-hidden />
                Assembly parts
              </span>
              <span className="abracad-mono text-[10px] text-[#64748B]">
                {layoutMode === "print" ? "3 printable · 1 BoM" : "4 layers"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {PARTS.map((part) => {
                const isHidden = hiddenParts[part.id] || (layoutMode === "print" && part.bomOnly);
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => togglePart(part.id)}
                    aria-pressed={!isHidden}
                    className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left text-xs transition ${
                      isHidden
                        ? "border-white/[0.04] bg-[#0B0F18] text-[#64748B]"
                        : "border-white/[0.07] bg-[#0E1420] text-[#E2E8F0] hover:border-white/[0.16]"
                    }`}
                    data-cuelume-press="tick"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{
                          backgroundColor: part.swatch,
                          opacity: isHidden ? 0.3 : 1,
                        }}
                      />
                      <span className="truncate font-medium">{part.name}</span>
                      {part.bomOnly ? (
                        <span className="abracad-mono shrink-0 rounded bg-white/[0.08] px-1.5 py-0.5 text-[9px] uppercase text-[#94A3B8]">
                          BoM Only
                        </span>
                      ) : null}
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-[#64748B]">
                      <span className="abracad-mono hidden text-[10px] sm:inline">{part.meta}</span>
                      {isHidden ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden />
                      ) : (
                        <Eye className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
