import Link from "next/link";
import { SITE } from "@/data/site";
import { TapTopHeader } from "./taptop-header";
import { TapTopMark } from "./taptop-mark";

export { TapTopMark };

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
        <TapTopHeader activePage={activePage} />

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
