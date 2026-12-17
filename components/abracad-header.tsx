"use client";

import Link from "next/link";
import { AbraCADMark } from "./abracad-mark";

export function AbraCADHeader({ activePage }: { activePage: "home" | "privacy" }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#D4DCE7] bg-[#F3F5F8]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:px-8">
        <Link
          href="/abracad"
          className="group flex items-center gap-2.5 text-[#0F172A] transition hover:opacity-85"
          data-cuelume-press="tick"
        >
          <AbraCADMark className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <span className="flex items-baseline gap-2.5">
            <span className="text-[17px] font-semibold tracking-[-0.03em]">AbraCAD</span>
            <span className="abracad-mono hidden border-l border-[#CBD5E1] pl-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#64748B] sm:inline">
              Parametric CAD Studio
            </span>
          </span>
        </Link>

        <nav aria-label="AbraCAD navigation" className="flex items-center gap-1 sm:gap-1.5">
          {activePage === "privacy" ? (
            <Link
              href="/abracad"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-[#475569] transition hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]"
              data-cuelume-press="tick"
            >
              Overview
            </Link>
          ) : (
            <>
              <a
                href="#capabilities"
                className="hidden rounded-md px-3 py-1.5 text-sm font-medium text-[#475569] transition hover:bg-[#E2E8F0]/70 hover:text-[#0F172A] md:inline-block"
                data-cuelume-press="tick"
              >
                Capabilities
              </a>
              <a
                href="#support"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-[#475569] transition hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]"
                data-cuelume-press="tick"
              >
                Support
              </a>
            </>
          )}

          <Link
            href="/abracad/privacy"
            aria-current={activePage === "privacy" ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
              activePage === "privacy"
                ? "bg-[#1D4ED8]/10 text-[#1D4ED8]"
                : "text-[#475569] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]"
            }`}
            data-cuelume-press="tick"
          >
            Privacy
          </Link>

          <span aria-hidden className="mx-1 hidden h-4 w-px bg-[#CBD5E1] sm:block" />

          <Link
            href="/"
            className="abracad-mono hidden rounded-md px-2.5 py-1.5 text-[11px] font-medium text-[#64748B] transition hover:text-[#0F172A] sm:inline-block"
            data-cuelume-press="tick"
          >
            jamesalmeida.me
          </Link>
        </nav>
      </div>
    </header>
  );
}
