"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Lock, RotateCcw } from "lucide-react";
import { useState } from "react";

type FormFactor = "duo" | "iphone" | "ipad";

const FORM_FACTORS: { id: FormFactor; label: string; caption: string }[] = [
  {
    id: "duo",
    label: "iPhone Duo",
    caption: "Laptop mode — Mac screen above the fold, Mac keyboard below",
  },
  {
    id: "iphone",
    label: "iPhone",
    caption: "Mac display resized for your phone so text stays readable",
  },
  {
    id: "ipad",
    label: "iPad",
    caption: "Full-width Mac display with on-screen keyboard",
  },
];

const ROW_1 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"];
const ROW_2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L"];
const ROW_3 = ["Z", "X", "C", "V", "B", "N", "M"];

const DEFAULT_NOTE = "Draft from my Mac";
const MAX_NOTE_LENGTH = 36;

export function TapTopShowcase() {
  const [mode, setMode] = useState<FormFactor>("duo");
  const [note, setNote] = useState(DEFAULT_NOTE);
  const [cmdActive, setCmdActive] = useState(false);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [pointer, setPointer] = useState({ x: 64, y: 54 });
  const reduceMotion = useReducedMotion();

  const flashKey = (key: string) => {
    setPressedKey(key);
    window.setTimeout(() => {
      setPressedKey((current) => (current === key ? null : current));
    }, 120);
  };

  const handleChar = (char: string) => {
    flashKey(char);
    if (cmdActive) {
      if (char === "A" || char === "K") {
        setNote("");
      }
      setCmdActive(false);
      return;
    }
    setNote((prev) => {
      if (prev.length >= MAX_NOTE_LENGTH) return prev;
      const nextChar = prev.length === 0 || prev.endsWith(" ") ? char : char.toLowerCase();
      return prev + nextChar;
    });
  };

  const handleBackspace = () => {
    flashKey("DEL");
    setNote((prev) => prev.slice(0, -1));
  };

  const handleSpace = () => {
    flashKey("SPACE");
    setNote((prev) => (prev.length > 0 && prev.length < MAX_NOTE_LENGTH ? `${prev} ` : prev));
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.min(88, Math.max(12, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(82, Math.max(22, ((event.clientY - rect.top) / rect.height) * 100));
    setPointer({ x, y });
  };

  const activeMeta = FORM_FACTORS.find((f) => f.id === mode) ?? FORM_FACTORS[0];

  const shellWidth =
    mode === "iphone" ? "max-w-[320px]" : mode === "duo" ? "max-w-[490px]" : "max-w-[600px]";

  const screenHeight =
    mode === "iphone" ? "h-[205px]" : mode === "duo" ? "h-[210px] sm:h-[235px]" : "h-[250px] sm:h-[280px]";

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Device frame */}
      <motion.div
        layout={!reduceMotion}
        transition={{ type: "spring", stiffness: 280, damping: 30 }}
        className={`mx-auto w-full ${shellWidth}`}
      >
        <div
          className="overflow-hidden rounded-[28px] border border-white/[0.14] bg-[#0E1420] p-2.5 shadow-[0_32px_90px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] sm:rounded-[32px] sm:p-3"
          onPointerMove={handlePointerMove}
        >
          {/* Upper half: Adapted macOS display */}
          <div
            className={`relative overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#101827] ${screenHeight}`}
            style={{
              backgroundImage:
                "radial-gradient(85% 90% at 15% 10%, rgba(91, 157, 255, 0.16) 0%, rgba(245, 184, 61, 0.08) 52%, rgba(16, 24, 39, 0.96) 100%)",
            }}
          >
            {/* macOS menu bar with TapTop menu-bar icon */}
            <div className="flex h-7 items-center justify-between border-b border-white/[0.08] bg-[#0B101B]/80 px-3 text-[11px] text-[#9AA4B2] backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <span className="font-semibold text-[#F2F5FA]">Notes</span>
                <span className="hidden text-[#6B7686] sm:inline">File</span>
                <span className="hidden text-[#6B7686] sm:inline">Edit</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3EDC81]/12 px-2 py-0.5 text-[10px] font-medium text-[#3EDC81]">
                  <Lock className="h-2.5 w-2.5" aria-hidden />
                  E2E
                </span>
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#F5B83D]/15 text-[9px] font-bold text-[#F5B83D]"
                  title="TapTop menu-bar app active"
                >
                  T
                </span>
              </div>
            </div>

            {/* Readable adapted macOS window */}
            <div className="flex h-[calc(100%-1.75rem)] flex-col p-3 sm:p-4">
              <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-white/[0.1] bg-[#121826]/95 shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
                {/* Window title bar */}
                <div className="flex items-center justify-between border-b border-white/[0.07] px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E5484D]/85" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F5B83D]/85" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#3EDC81]/85" />
                  </div>
                  <span className="taptop-mono text-[10px] text-[#6B7686]">
                    {mode === "iphone"
                      ? "Mac · Resized for iPhone"
                      : mode === "duo"
                        ? "Mac · Resized for Duo"
                        : "Mac · Resized for iPad"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNote(DEFAULT_NOTE)}
                    className="inline-flex items-center gap-1 text-[10px] text-[#6B7686] transition hover:text-[#F2F5FA]"
                    title="Reset demo text"
                    aria-label="Reset demo text"
                  >
                    <RotateCcw className="h-2.5 w-2.5" aria-hidden />
                  </button>
                </div>

                {/* Window body with live keyboard output */}
                <div className="flex flex-1 flex-col justify-between p-3.5 text-left sm:p-4">
                  <div className="space-y-1.5">
                    <p className="taptop-mono text-[10px] uppercase tracking-[0.12em] text-[#F5B83D]">
                      Mac display · legible text
                    </p>
                    <p className="text-base font-medium tracking-[-0.01em] text-[#F2F5FA] sm:text-lg">
                      {note || <span className="text-[#6B7686]">Tap keys below to type…</span>}
                      <span
                        aria-hidden
                        className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-[#F5B83D] align-baseline motion-safe:animate-pulse"
                      />
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-[11px] text-[#6B7686]">
                    <span>Direct paired session</span>
                    <span className="taptop-mono text-[10px] text-[#9AA4B2]">
                      {cmdActive ? "⌘ held" : "Tap keys below"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle Mac pointer following hover over device */}
            <div
              aria-hidden
              className="pointer-events-none absolute z-10 hidden sm:block"
              style={{
                left: `${pointer.x}%`,
                top: `${pointer.y}%`,
                transition: reduceMotion ? undefined : "left 140ms ease-out, top 140ms ease-out",
              }}
            >
              <svg width="16" height="20" viewBox="0 0 16 20" fill="none">
                <path
                  d="M2 1.5L13.5 11.2L8.4 11.9L10.8 17.1L8.4 18.2L6.1 13L2.2 16.3L2 1.5Z"
                  fill="#F2F5FA"
                  stroke="#0A0F18"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Machined fold / hinge divider on iPhone Duo */}
          {mode === "duo" ? (
            <div
              aria-hidden
              className="relative my-2 flex items-center justify-center"
            >
              <div className="h-[5px] w-full rounded-full bg-gradient-to-b from-[#06090F] via-[#1C2638] to-[#06090F] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" />
              <span className="taptop-mono absolute rounded-full border border-white/[0.08] bg-[#0E1420] px-2.5 py-0.5 text-[9px] uppercase tracking-[0.16em] text-[#6B7686]">
                Fold
              </span>
            </div>
          ) : (
            <div aria-hidden className="h-2.5" />
          )}

          {/* Lower half: Tactile Mac keyboard surface */}
          <div className="rounded-[18px] border border-white/[0.07] bg-[#1A2333] p-2 sm:p-2.5">
            <div className="space-y-1.5">
              {/* Row 1 */}
              <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
                {ROW_1.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleChar(key)}
                    data-pressed={pressedKey === key}
                    className="taptop-key flex h-8 items-center justify-center rounded-[8px] text-xs font-medium text-[#F2F5FA] transition sm:h-9 sm:text-[13px]"
                  >
                    {key}
                  </button>
                ))}
              </div>

              {/* Row 2 */}
              <div className="mx-auto grid w-[92%] grid-cols-9 gap-1 sm:gap-1.5">
                {ROW_2.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleChar(key)}
                    data-pressed={pressedKey === key}
                    className="taptop-key flex h-8 items-center justify-center rounded-[8px] text-xs font-medium text-[#F2F5FA] transition sm:h-9 sm:text-[13px]"
                  >
                    {key}
                  </button>
                ))}
              </div>

              {/* Row 3 */}
              <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    flashKey("SHIFT");
                    setCmdActive(false);
                  }}
                  data-pressed={pressedKey === "SHIFT"}
                  className="taptop-key col-span-1 flex h-8 items-center justify-center rounded-[8px] text-[11px] font-medium text-[#9AA4B2] transition sm:h-9"
                  aria-label="Shift"
                >
                  ⇧
                </button>
                {ROW_3.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleChar(key)}
                    data-pressed={pressedKey === key}
                    className="taptop-key flex h-8 items-center justify-center rounded-[8px] text-xs font-medium text-[#F2F5FA] transition sm:h-9 sm:text-[13px]"
                  >
                    {key}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleBackspace}
                  data-pressed={pressedKey === "DEL"}
                  className="taptop-key col-span-2 flex h-8 items-center justify-center rounded-[8px] text-[11px] font-medium text-[#9AA4B2] transition sm:h-9"
                  aria-label="Delete"
                >
                  ⌫
                </button>
              </div>

              {/* Row 4: Modifiers + Spacebar */}
              <div className="grid grid-cols-12 gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    flashKey("CTRL");
                    setCmdActive(false);
                  }}
                  data-pressed={pressedKey === "CTRL"}
                  className="taptop-key col-span-2 flex h-8 items-center justify-center rounded-[8px] text-[11px] font-medium text-[#9AA4B2] transition sm:h-9"
                  aria-label="Control"
                >
                  ⌃
                </button>
                <button
                  type="button"
                  onClick={() => setCmdActive((prev) => !prev)}
                  aria-pressed={cmdActive}
                  className={`col-span-2 flex h-8 items-center justify-center rounded-[8px] text-[12px] font-semibold transition sm:h-9 ${
                    cmdActive
                      ? "bg-[#F5B83D] text-[#0A0F18] shadow-[0_0_16px_rgba(245,184,61,0.35)]"
                      : "taptop-key text-[#F5B83D]"
                  }`}
                  aria-label="Command"
                >
                  ⌘
                </button>
                <button
                  type="button"
                  onClick={handleSpace}
                  data-pressed={pressedKey === "SPACE"}
                  className="taptop-key col-span-6 flex h-8 items-center justify-center rounded-[8px] text-[11px] font-medium text-[#6B7686] transition sm:h-9"
                  aria-label="Space"
                >
                  space
                </button>
                <button
                  type="button"
                  onClick={() => setNote(DEFAULT_NOTE)}
                  className="taptop-key col-span-2 flex h-8 items-center justify-center rounded-[8px] text-[11px] font-medium text-[#9AA4B2] transition sm:h-9"
                  aria-label="Return"
                >
                  ↵
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Form-factor switcher */}
      <div className="mt-6 flex flex-col items-center gap-3">
        <div
          role="tablist"
          aria-label="TapTop form factors"
          className="inline-flex rounded-full border border-white/[0.1] bg-[#121826] p-1"
        >
          {FORM_FACTORS.map((item) => {
            const selected = item.id === mode;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setMode(item.id)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
                  selected ? "text-[#0A0F18]" : "text-[#9AA4B2] hover:text-[#F2F5FA]"
                }`}
                data-cuelume-press="tick"
              >
                {selected ? (
                  <motion.span
                    layoutId="taptop-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#F5B83D]"
                  />
                ) : null}
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>
        <p className="text-center text-xs text-[#6B7686] sm:text-sm">{activeMeta.caption}</p>
      </div>
    </div>
  );
}
