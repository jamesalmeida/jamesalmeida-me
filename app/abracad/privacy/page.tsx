import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AbraCADShell } from "@/components/abracad-shell";
import { SITE } from "@/data/site";
import { OG_IMAGE, OG_MEDIA } from "@/lib/og";

const description =
  "Plain-language privacy policy for AbraCAD: local-first browser WASM execution, localStorage and IndexedDB storage, offline Instant Local mode, direct BYOK AI provider calls, and zero developer tracking.";

export const metadata: Metadata = {
  title: "AbraCAD Privacy Policy",
  description,
  alternates: { canonical: "/abracad/privacy" },
  openGraph: {
    title: "AbraCAD Privacy Policy",
    description,
    url: "/abracad/privacy",
    ...OG_MEDIA,
  },
  twitter: {
    card: "summary_large_image",
    title: "AbraCAD Privacy Policy",
    description,
    creator: SITE.xHandle,
    images: [OG_IMAGE],
  },
};

const SECTIONS: { index: string; title: string; body: React.ReactNode }[] = [
  {
    index: "01",
    title: "No accounts required",
    body: (
      <p>
        AbraCAD requires no sign-up and no user account. You do not need to provide a name, email
        address, or phone number to use the studio.
      </p>
    ),
  },
  {
    index: "02",
    title: "Local-first geometry and browser storage",
    body: (
      <>
        <p>
          3D modeling, Sculta WebAssembly (WASM) geometry kernel evaluation, OpenCASCADE STEP
          import, .abracad project files, and CAD exports (.STEP, .3MF, .STL, .GLB, .zip, and .SVG)
          run locally inside your browser.
        </p>
        <p>
          Autosaved workspace state, build plate preferences, and imported CAD assets are stored
          locally on your device using browser storage (<code>localStorage</code> and{" "}
          <code>IndexedDB</code>). This data stays on your device and can be deleted at any time by
          clearing site data in your browser settings.
        </p>
      </>
    ),
  },
  {
    index: "03",
    title: "Offline Instant Local mode",
    body: (
      <p>
        Instant Local mode runs entirely in your browser with no API key and makes no external AI
        network calls.
      </p>
    ),
  },
  {
    index: "04",
    title: "Bring Your Own Key (BYOK) AI providers",
    body: (
      <>
        <p>
          If you choose to enter an OpenAI, Anthropic Claude, or Google Gemini API key, that key is
          stored only in your browser&apos;s <code>localStorage</code> and is never sent to me.
        </p>
        <p>
          Prompts you submit—including any reference photos, sketches, or 3D viewport snapshots you
          choose to attach—are sent directly from your browser to the AI provider you selected and
          are governed by that provider&apos;s own terms and privacy policy.
        </p>
      </>
    ),
  },
  {
    index: "05",
    title: "No developer telemetry or tracking",
    body: (
      <>
        <p>
          AbraCAD does not collect analytics, crash reports, advertising identifiers, or copies of
          your designs or prompts. I do not track how you use the studio or see the models you
          build.
        </p>
        <p>
          If you click an external link—such as a McMaster-Carr hardware part link—your visit to
          that website is governed by its own privacy policy.
        </p>
      </>
    ),
  },
  {
    index: "06",
    title: "Future hosted features",
    body: (
      <p>
        If optional accounts, cloud storage, or hosted AI features are added later, I will update
        this privacy policy before those features ship.
      </p>
    ),
  },
];

export default function AbraCADPrivacyPage() {
  return (
    <AbraCADShell activePage="privacy">
      <article className="mx-auto max-w-3xl space-y-10 pb-8 pt-10 sm:pt-14">
        <div className="space-y-6">
          <Link
            href="/abracad"
            className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#475569] transition hover:border-[#94A3B8] hover:text-[#0F172A]"
            data-cuelume-press="tick"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to AbraCAD
          </Link>

          <header className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1D4ED8]/25 bg-[#1D4ED8]/[0.07] px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden />
              <span className="abracad-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8]">
                AbraCAD · Local-First CAD
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-[-0.04em] text-[#0F172A] sm:text-5xl">
              AbraCAD Privacy Policy
            </h1>

            <p className="max-w-2xl text-base leading-7 text-[#475569]">
              How AbraCAD handles your projects, browser storage, and optional AI provider keys, in
              plain language.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#D4DCE7] pt-4 text-xs text-[#64748B]">
              <span className="abracad-mono font-medium text-[#0F172A]">
                Effective date: December 17, 2026
              </span>
              <span aria-hidden>·</span>
              <span>
                Covers AbraCAD only. For this website and its chat, see the{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-[#1D4ED8] underline-offset-4 hover:underline"
                  data-cuelume-hover="whisper"
                  data-cuelume-press="tick"
                >
                  site privacy policy
                </Link>
                .
              </span>
            </div>
          </header>
        </div>

        <div className="space-y-4">
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              className="space-y-3 rounded-xl border border-[#D4DCE7] bg-white p-6 shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
            >
              <div className="flex items-baseline gap-3">
                <span className="abracad-mono text-xs font-semibold text-[#1D4ED8]">
                  {section.index}
                </span>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-2xl">
                  {section.title}
                </h2>
              </div>
              <div className="space-y-3 pl-0 text-sm leading-6 text-[#475569] sm:pl-7 sm:text-[15px] sm:leading-7 [&_code]:rounded [&_code]:bg-[#F1F5F9] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-[#0F172A]">
                {section.body}
              </div>
            </section>
          ))}
        </div>

        <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#C6D1E0] bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#0F172A]">Contact</h2>
            <p className="text-sm leading-6 text-[#475569]">
              Questions about this policy or AbraCAD support? Email me at{" "}
              <a
                href={`mailto:${SITE.email}`}
                className="font-semibold text-[#0F172A] underline decoration-[#1D4ED8]/50 underline-offset-4 transition hover:text-[#1D4ED8]"
                data-cuelume-hover="whisper"
                data-cuelume-press="tick"
              >
                {SITE.email}
              </a>
              .
            </p>
          </div>
          <a
            href={`mailto:${SITE.email}`}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
            data-cuelume-hover="whisper"
            data-cuelume-press="tick"
          >
            <Mail className="h-4 w-4" aria-hidden />
            Email support
          </a>
        </section>
      </article>
    </AbraCADShell>
  );
}
