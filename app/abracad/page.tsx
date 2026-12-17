import {
  ArrowRight,
  Cpu,
  Download,
  Eye,
  Grid3x3,
  HardDrive,
  KeyRound,
  Layers,
  Mail,
  MessageSquare,
  Monitor,
  Move3d,
  ShieldCheck,
  Tablet,
  WifiOff,
  Wrench,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AbraCADShell } from "@/components/abracad-shell";
import { AbraCADShowcase } from "@/components/abracad-showcase";
import { SITE } from "@/data/site";
import { OG_IMAGE, OG_MEDIA } from "@/lib/og";

const description =
  "Speak it. Print it. An AI-first, browser- and iPad-ready parametric CAD studio for designing 3D-printable parts and multi-part assemblies from plain English.";

export const metadata: Metadata = {
  title: "AbraCAD",
  description,
  alternates: { canonical: "/abracad" },
  openGraph: {
    title: "AbraCAD — Speak it. Print it.",
    description,
    url: "/abracad",
    ...OG_MEDIA,
  },
  twitter: {
    card: "summary_large_image",
    title: "AbraCAD — Speak it. Print it.",
    description,
    creator: SITE.xHandle,
    images: [OG_IMAGE],
  },
};

const PROVIDERS = ["OpenAI", "Anthropic Claude", "Google Gemini", "Instant Local"];
const IMPORT_FORMATS = [".STEP", ".STP", ".IGES", ".STL", ".OBJ", ".GLB"];
const EXPORT_FORMATS = [".abracad", ".STEP", ".3MF", ".STL", ".GLB", ".zip", ".SVG"];

const PRIVACY_PILLARS = [
  {
    icon: HardDrive,
    title: "Local-first WASM execution",
    body: "Geometry evaluation, STEP imports, .abracad saves, and CAD exports run locally in your browser. Workspace data stays in localStorage and IndexedDB on your device.",
  },
  {
    icon: WifiOff,
    title: "Offline Instant Local or direct BYOK",
    body: "Use Instant Local mode completely offline with no API key, or bring your own OpenAI, Anthropic Claude, or Google Gemini key for direct browser-to-provider calls.",
  },
  {
    icon: ShieldCheck,
    title: "Zero developer tracking",
    body: "No accounts required, no analytics, no crash reports, no ads, and no copies of your designs sent to me.",
  },
];

const PLATFORMS = [
  {
    icon: Monitor,
    label: "Modern desktop browsers",
    detail: "Chrome, Safari, Firefox, and Edge with WebAssembly and WebGL.",
  },
  {
    icon: Tablet,
    label: "iPad Safari (Web App)",
    detail: "Touch-ready parametric sliders, push/pull, and Add to Home Screen full-screen mode.",
  },
];

export default function AbraCADPage() {
  return (
    <AbraCADShell activePage="home">
      <div className="space-y-16 pb-8 pt-8 sm:space-y-24 sm:pt-12">
        {/* Hero */}
        <section className="space-y-8">
          <div className="mx-auto max-w-3xl space-y-4 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white/90 px-3.5 py-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" aria-hidden />
              <span className="abracad-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#475569]">
                In development · Browser &amp; iPad CAD
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-[-0.045em] text-[#0F172A] sm:text-5xl lg:text-[60px] lg:leading-[1.04]">
              AbraCAD
              <span className="mt-1 block text-[#1D4ED8]">Speak it. Print it.</span>
            </h1>

            <p className="mx-auto max-w-2xl text-balance text-base leading-relaxed text-[#475569] sm:text-lg sm:leading-7">
              An AI-first, browser- and iPad-ready parametric CAD studio for designing 3D-printable
              parts and multi-part assemblies from plain English.
            </p>
          </div>

          {/* Interactive 3D CAD studio hero */}
          <AbraCADShowcase />
        </section>

        {/* Capabilities — architectural drafting plate grid */}
        <section id="capabilities" className="space-y-8 scroll-mt-20">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D4DCE7] pb-6 md:flex-row md:items-end">
            <div className="space-y-2">
              <p className="abracad-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#1D4ED8]">
                Studio capabilities
              </p>
              <h2 className="text-3xl font-bold tracking-[-0.035em] text-[#0F172A] sm:text-4xl">
                Plain English in. Real parametric geometry out.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#475569]">
              Powered by Sculta (a pure-Rust WASM geometry kernel), Three.js, and OpenCASCADE STEP
              import—engineered to run locally in your browser.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* 01: Conversational AI CAD */}
            <article className="flex flex-col justify-between gap-6 rounded-xl border border-[#D4DCE7] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1D4ED8]/20 bg-[#1D4ED8]/[0.07] text-[#1D4ED8]">
                    <MessageSquare className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="abracad-mono text-[11px] font-medium text-[#64748B]">
                    SPEC 01
                  </span>
                </div>

                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <div className="flex flex-wrap gap-1.5">
                    {PROVIDERS.map((provider) => (
                      <span
                        key={provider}
                        className={`abracad-mono rounded border px-2 py-0.5 text-[11px] font-medium ${
                          provider === "Instant Local"
                            ? "border-[#1D4ED8]/30 bg-[#1D4ED8]/10 text-[#1D4ED8]"
                            : "border-[#D4DCE7] bg-white text-[#334155]"
                        }`}
                      >
                        {provider}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
                  Conversational AI CAD (BYOK + Instant Local)
                </h3>
                <p className="text-sm leading-6 text-[#475569]">
                  Describe multi-part 3D-printable assemblies in plain English, attach reference
                  sketches or photos, watch live reasoning and self-repair, and iterate with
                  clickable quick-replies. Works with OpenAI, Anthropic Claude, Google Gemini
                  (Bring Your Own Key), or offline Instant Local mode.
                </p>
              </div>
            </article>

            {/* 02: Live 3D Viewport Vision */}
            <article className="flex flex-col justify-between gap-6 rounded-xl border border-[#D4DCE7] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1D4ED8]/20 bg-[#1D4ED8]/[0.07] text-[#1D4ED8]">
                    <Eye className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="abracad-mono text-[11px] font-medium text-[#64748B]">
                    SPEC 02
                  </span>
                </div>

                {/* 4-view quad snapshot schematic */}
                <div className="grid grid-cols-4 gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#0F141E] p-2.5 text-center">
                  {["ISO", "Front", "Right", "Top"].map((view) => (
                    <div
                      key={view}
                      className="rounded border border-white/[0.1] bg-[#161F2E] px-2 py-2"
                    >
                      <span className="abracad-mono block text-[10px] font-medium text-[#93C5FD]">
                        {view}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
                  Live 3D Viewport Vision
                </h3>
                <p className="text-sm leading-6 text-[#475569]">
                  Auto-attach your current 3D view, or force a single-view or 4-view (ISO / Front /
                  Right / Top) snapshot into your next prompt so the AI sees your geometry as you
                  iterate.
                </p>
              </div>
            </article>

            {/* 03: Direct Push/Pull & Parametric Precision */}
            <article className="flex flex-col justify-between gap-6 rounded-xl border border-[#D4DCE7] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D94826]/25 bg-[#D94826]/[0.08] text-[#D94826]">
                    <Move3d className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="abracad-mono text-[11px] font-medium text-[#64748B]">
                    SPEC 03
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-[#1D4ED8]" aria-hidden />
                    <span className="abracad-mono text-xs font-medium text-[#0F172A]">
                      Sculta · Rust WASM
                    </span>
                  </div>
                  <span className="abracad-mono rounded bg-[#D94826]/10 px-2 py-0.5 text-[11px] font-semibold text-[#D94826]">
                    ~5–25 ms rebuild
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
                  Direct Push/Pull &amp; Parametric Precision
                </h3>
                <p className="text-sm leading-6 text-[#475569]">
                  Tap any planar face to drag a 3D push/pull arrow or scrub parametric dimension
                  sliders, powered by Sculta (a pure-Rust WASM geometry kernel) with ~5–25 ms
                  off-thread rebuilds.
                </p>
              </div>
            </article>

            {/* 04: Assemblies, Exploded View & Fit References */}
            <article className="flex flex-col justify-between gap-6 rounded-xl border border-[#D4DCE7] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1D4ED8]/20 bg-[#1D4ED8]/[0.07] text-[#1D4ED8]">
                    <Layers className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="abracad-mono text-[11px] font-medium text-[#64748B]">
                    SPEC 04
                  </span>
                </div>

                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {IMPORT_FORMATS.map((ext) => (
                      <span
                        key={ext}
                        className="abracad-mono rounded border border-[#D4DCE7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#334155]"
                      >
                        {ext}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
                  Assembly Parts, Exploded View &amp; Fit References
                </h3>
                <p className="text-sm leading-6 text-[#475569]">
                  Hide or solo individual layers, scrub Exploded View, group parts for combined
                  export while keeping them individually editable, and inspect live fit and
                  clearance contacts. Bring in approximate device mockups or real .STEP, .STP,
                  .IGES, .STL, .OBJ, and .GLB reference CAD files via OpenCASCADE STEP import.
                </p>
              </div>
            </article>

            {/* 05: Multi-Plate 3D Print Layout & Hardware BoM */}
            <article className="flex flex-col justify-between gap-6 rounded-xl border border-[#D4DCE7] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D94826]/25 bg-[#D94826]/[0.08] text-[#D94826]">
                    <Grid3x3 className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="abracad-mono text-[11px] font-medium text-[#64748B]">
                    SPEC 05
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
                  <span className="abracad-mono text-xs font-medium text-[#0F172A]">
                    Bambu Lab H3C · 330 × 320 × 325 mm
                  </span>
                  <span className="abracad-mono inline-flex items-center gap-1 rounded border border-[#D4DCE7] bg-white px-2 py-0.5 text-[10px] font-medium text-[#475569]">
                    <Wrench className="h-3 w-3 text-[#D94826]" aria-hidden />
                    CSV BoM
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
                  Multi-Plate 3D Print Layout &amp; Hardware BoM
                </h3>
                <p className="text-sm leading-6 text-[#475569]">
                  Toggle between Assembly and auto-oriented, multi-plate Print Layout with
                  customizable build plate presets (Solid, Transparent, or Grid Only). Scan screw
                  holes for bolt/nut or wood screw suggestions with McMaster-Carr links, mark
                  hardware CAD as BoM Only, and export CSV Bills of Materials.
                </p>
              </div>
            </article>

            {/* 06: Portable Projects & Open CAD Exports */}
            <article className="flex flex-col justify-between gap-6 rounded-xl border border-[#D4DCE7] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1D4ED8]/20 bg-[#1D4ED8]/[0.07] text-[#1D4ED8]">
                    <Download className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="abracad-mono text-[11px] font-medium text-[#64748B]">
                    SPEC 06
                  </span>
                </div>

                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {EXPORT_FORMATS.map((ext) => (
                      <span
                        key={ext}
                        className={`abracad-mono rounded border px-2 py-0.5 text-[11px] font-medium ${
                          ext === ".abracad"
                            ? "border-[#1D4ED8]/30 bg-[#1D4ED8]/10 text-[#1D4ED8]"
                            : "border-[#D4DCE7] bg-white text-[#334155]"
                        }`}
                      >
                        {ext}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
                  Portable Projects &amp; Open CAD Exports
                </h3>
                <p className="text-sm leading-6 text-[#475569]">
                  Save and load portable .abracad (and .sculta) project files locally, and export
                  .STEP, .3MF, .STL, .GLB, multi-file .zip archives, and native 2D .SVG
                  orthographic blueprints—ready for your slicer or downstream CAD tools.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Local-first & Privacy summary */}
        <section className="overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0F172A] p-6 text-[#F1F5F9] shadow-[0_20px_50px_rgba(15,23,42,0.14)] sm:p-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.1] pb-6 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="abracad-mono inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                <KeyRound className="h-3.5 w-3.5" aria-hidden />
                Local-first &amp; private
              </p>
              <h2 className="text-3xl font-bold tracking-[-0.03em] text-white">
                Your geometry stays in your browser.
              </h2>
            </div>

            <Link
              href="/abracad/privacy"
              className="inline-flex items-center gap-2 self-start rounded-lg border border-white/[0.16] bg-white/[0.08] px-4 py-2.5 text-sm font-medium text-white transition hover:border-white/[0.3] hover:bg-white/[0.14] sm:self-auto"
              data-cuelume-hover="whisper"
              data-cuelume-press="tick"
            >
              Read the AbraCAD privacy policy
              <ArrowRight className="h-4 w-4 text-[#60A5FA]" aria-hidden />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PRIVACY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-white/[0.08] bg-[#162033] p-5"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB]/20 text-[#60A5FA]">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-white">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#CBD5E1]">{pillar.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Platforms & Status */}
        <section className="grid gap-5 md:grid-cols-5">
          <div className="space-y-4 rounded-xl border border-[#D4DCE7] bg-white p-6 md:col-span-3">
            <p className="abracad-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
              Platforms
            </p>
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#0F172A]">
              Desktop browsers &amp; iPad
            </h2>
            <ul className="divide-y divide-[#E2E8F0]">
              {PLATFORMS.map((platform) => {
                const Icon = platform.icon;
                return (
                  <li
                    key={platform.label}
                    className="flex items-start gap-3.5 py-4 first:pt-1 last:pb-0"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4DCE7] bg-[#F8FAFC] text-[#1D4ED8]">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#0F172A]">{platform.label}</p>
                      <p className="text-sm leading-6 text-[#475569]">{platform.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-xl border border-[#D4DCE7] bg-white p-6 md:col-span-2">
            <div className="space-y-3">
              <p className="abracad-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#D94826]">
                Status
              </p>
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#0F172A]">
                In development
              </h2>
              <p className="text-sm leading-6 text-[#475569]">
                AbraCAD is in active development. It runs as a local-first web application on
                desktop browsers and iPad Safari without requiring native installs or accounts.
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
              <p className="abracad-mono text-[11px] text-[#475569]">
                Sculta Rust WASM · Three.js · OpenCASCADE STEP
              </p>
            </div>
          </div>
        </section>

        {/* Support */}
        <section
          id="support"
          className="scroll-mt-20 rounded-2xl border border-[#C6D1E0] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <p className="abracad-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
                Support
              </p>
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#0F172A] sm:text-3xl">
                Questions or feedback about AbraCAD?
              </h2>
              <p className="max-w-xl text-sm leading-6 text-[#475569]">
                Email me directly at{" "}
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

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${SITE.email}`}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
                data-cuelume-hover="whisper"
                data-cuelume-press="tick"
              >
                <Mail className="h-4 w-4" aria-hidden />
                Email support
              </a>
              <Link
                href="/abracad/privacy"
                className="inline-flex h-11 items-center rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-5 text-sm font-medium text-[#0F172A] transition hover:border-[#94A3B8] hover:bg-[#F1F5F9]"
                data-cuelume-hover="whisper"
                data-cuelume-press="tick"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AbraCADShell>
  );
}
