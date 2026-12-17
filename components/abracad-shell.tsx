import Link from "next/link";
import { SITE } from "@/data/site";
import { AbraCADHeader } from "./abracad-header";
import { AbraCADMark } from "./abracad-mark";

export { AbraCADMark };

export function AbraCADShell({
  children,
  activePage,
}: {
  children: React.ReactNode;
  activePage: "home" | "privacy";
}) {
  return (
    <div className="abracad-page">
      {/* Subtle blueprint wash behind the top section */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[440px]"
        style={{
          background:
            "radial-gradient(65% 55% at 50% -10%, rgba(29, 78, 216, 0.08) 0%, rgba(217, 72, 38, 0.03) 48%, rgba(243, 245, 248, 0) 100%)",
        }}
      />

      <div className="relative flex min-h-full flex-col">
        <AbraCADHeader activePage={activePage} />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8">{children}</main>

        <footer className="mt-16 border-t border-[#D4DCE7] bg-[#EAEFF5]/85">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-[#64748B] sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <AbraCADMark className="h-5 w-5" />
              <span className="font-semibold text-[#0F172A]">AbraCAD</span>
              <span aria-hidden className="text-[#CBD5E1]">
                /
              </span>
              <span className="abracad-mono text-[11px] text-[#475569]">Speak it. Print it.</span>
              <span aria-hidden className="text-[#CBD5E1]">
                ·
              </span>
              <span>by James Almeida</span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/abracad"
                className="font-medium text-[#475569] transition hover:text-[#0F172A]"
                data-cuelume-press="tick"
              >
                Overview
              </Link>
              <Link
                href="/abracad/privacy"
                className="font-medium text-[#475569] transition hover:text-[#0F172A]"
                data-cuelume-press="tick"
              >
                Privacy Policy
              </Link>
              <a
                href={`mailto:${SITE.email}`}
                className="abracad-mono text-[11px] font-medium text-[#475569] transition hover:text-[#1D4ED8]"
                data-cuelume-hover="whisper"
                data-cuelume-press="tick"
              >
                {SITE.email}
              </a>
              <Link
                href="/"
                className="abracad-mono text-[11px] text-[#64748B] transition hover:text-[#0F172A]"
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
