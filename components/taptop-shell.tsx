import Link from "next/link";
import { SITE } from "@/data/site";

export function TapTopMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        fill="#121826"
        stroke="rgba(255,255,255,0.12)"
      />
      {/* Upper display half (above the fold) */}
      <rect
        x="7"
        y="6.5"
        width="18"
        height="9.5"
        rx="2.2"
        fill="#1A2333"
        stroke="#F5B83D"
        strokeWidth="1.4"
      />
      <rect x="9.5" y="9.2" width="6.5" height="1.6" rx="0.8" fill="#F2F5FA" fillOpacity="0.85" />
      <rect x="9.5" y="12" width="4" height="1.4" rx="0.7" fill="#3EDC81" />
      {/* Hinge line */}
      <line x1="6.5" y1="18.2" x2="25.5" y2="18.2" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      {/* Lower keyboard half (below the fold) */}
      <rect x="7" y="20.2" width="3.5" height="2.2" rx="0.7" fill="#2B374D" />
      <rect x="11.5" y="20.2" width="3.5" height="2.2" rx="0.7" fill="#2B374D" />
      <rect x="16" y="20.2" width="3.5" height="2.2" rx="0.7" fill="#2B374D" />
      <rect x="20.5" y="20.2" width="4.5" height="2.2" rx="0.7" fill="#F5B83D" fillOpacity="0.9" />
      <rect x="9.5" y="23.4" width="13" height="2.1" rx="0.8" fill="#232D3F" />
    </svg>
  );
}

export function TapTopShell({
  children,
  activePage,
}: {
  children: React.ReactNode;
  activePage: "home" | "privacy";
}) {
  return (
    <div className="taptop-page">
      {/* Subtle atmospheric lighting behind the hero */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] opacity-80"
        style={{
          background:
            "radial-gradient(60% 55% at 50% -10%, rgba(245, 184, 61, 0.14) 0%, rgba(91, 157, 255, 0.06) 45%, rgba(10, 15, 24, 0) 100%)",
        }}
      />

      <div className="relative flex min-h-full flex-col">
        <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#0A0F18]/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
            <Link
              href="/taptop"
              className="group flex items-center gap-2.5 text-[#F2F5FA] transition hover:opacity-90"
              data-cuelume-press="tick"
            >
              <TapTopMark className="h-8 w-8 shrink-0" />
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
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#9AA4B2] transition hover:bg-white/[0.05] hover:text-[#F2F5FA]"
                  data-cuelume-press="tick"
                >
                  Support
                </a>
              )}
              <Link
                href="/taptop/privacy"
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
                className="hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#6B7686] transition hover:text-[#9AA4B2] sm:inline-block"
                data-cuelume-press="tick"
              >
                jamesalmeida.me
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6">{children}</main>

        <footer className="mt-16 border-t border-white/[0.07] bg-[#080C14]/70">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-[#6B7686] sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-center gap-2.5">
              <TapTopMark className="h-5 w-5 opacity-80" />
              <span className="text-[#9AA4B2]">TapTop: Remote Desktop</span>
              <span aria-hidden>·</span>
              <span>by James Almeida</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/taptop"
                className="transition hover:text-[#F2F5FA]"
                data-cuelume-press="tick"
              >
                Overview
              </Link>
              <Link
                href="/taptop/privacy"
                className="transition hover:text-[#F2F5FA]"
                data-cuelume-press="tick"
              >
                Privacy Policy
              </Link>
              <a
                href={`mailto:${SITE.email}`}
                className="transition hover:text-[#F2F5FA]"
                data-cuelume-hover="whisper"
                data-cuelume-press="tick"
              >
                {SITE.email}
              </a>
              <Link
                href="/"
                className="transition hover:text-[#F2F5FA]"
                data-cuelume-press="tick"
              >
                jamesalmeida.me
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
