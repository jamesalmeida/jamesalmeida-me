"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TapTopMark } from "./taptop-mark";

export function TapTopHeader({ activePage }: { activePage: "home" | "privacy" }) {
  // On /taptop, keep the top clean above the fold and slide the nav bar in once
  // the big hero TapTop title scrolls out of view.
  const [revealed, setRevealed] = useState(activePage !== "home");

  useEffect(() => {
    if (activePage !== "home") {
      setRevealed(true);
      return;
    }

    const scrollRoot = document.querySelector<HTMLElement>(".taptop-page");
    const heroTitle = document.getElementById("taptop-hero-title");
    if (!heroTitle) return;

    const update = () => {
      const scrolled = scrollRoot ? scrollRoot.scrollTop : window.scrollY;
      if (scrolled <= 10) {
        setRevealed(false);
        return;
      }
      const rootTop = scrollRoot?.getBoundingClientRect().top ?? 0;
      const titleRect = heroTitle.getBoundingClientRect();
      setRevealed(titleRect.bottom <= rootTop + 8);
    };

    update();
    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });

    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [activePage]);

  const isOverlay = activePage === "home";

  return (
    <header
      aria-hidden={isOverlay && !revealed ? true : undefined}
      className={
        isOverlay
          ? `fixed inset-x-0 top-0 z-20 border-b border-white/[0.07] bg-[#0A0F18]/85 backdrop-blur-xl transition-[transform,opacity] duration-300 ease-out ${
              revealed
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-full opacity-0"
            }`
          : "sticky top-0 z-20 border-b border-white/[0.07] bg-[#0A0F18]/80 backdrop-blur-xl"
      }
    >
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        <Link
          href="/taptop"
          tabIndex={isOverlay && !revealed ? -1 : undefined}
          className="group flex items-center gap-2.5 text-[#F2F5FA] transition hover:opacity-90"
          data-cuelume-press="tick"
        >
          <TapTopMark className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <span className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold tracking-[-0.02em]">TapTop</span>
            <span className="taptop-mono hidden text-[11px] uppercase tracking-[0.12em] text-[#6B7686] sm:inline">
              Remote Desktop
            </span>
          </span>
        </Link>

        <nav aria-label="TapTop navigation" className="flex items-center gap-1 sm:gap-2">
          {activePage === "privacy" ? (
            <Link
              href="/taptop"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#9AA4B2] transition hover:bg-white/[0.05] hover:text-[#F2F5FA]"
              data-cuelume-press="tick"
            >
              Overview
            </Link>
          ) : (
            <a
              href="#support"
              tabIndex={!revealed ? -1 : undefined}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#9AA4B2] transition hover:bg-white/[0.05] hover:text-[#F2F5FA]"
              data-cuelume-press="tick"
            >
              Support
            </a>
          )}
          <Link
            href="/taptop/privacy"
            tabIndex={isOverlay && !revealed ? -1 : undefined}
            aria-current={activePage === "privacy" ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              activePage === "privacy"
                ? "bg-white/[0.08] text-[#F2F5FA]"
                : "text-[#9AA4B2] hover:bg-white/[0.05] hover:text-[#F2F5FA]"
            }`}
            data-cuelume-press="tick"
          >
            Privacy
          </Link>
          <span aria-hidden className="mx-1 hidden h-4 w-px bg-white/[0.1] sm:block" />
          <Link
            href="/"
            tabIndex={isOverlay && !revealed ? -1 : undefined}
            className="hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#6B7686] transition hover:text-[#9AA4B2] sm:inline-block"
            data-cuelume-press="tick"
          >
            jamesalmeida.me
          </Link>
        </nav>
      </div>
    </header>
  );
}
