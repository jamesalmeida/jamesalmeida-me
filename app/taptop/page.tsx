import { ArrowRight, KeyRound, Laptop, Lock, Mail, MonitorSmartphone, QrCode, ShieldCheck, Smartphone, Tablet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TapTopShell } from "@/components/taptop-shell";
import { TapTopShowcase } from "@/components/taptop-showcase";
import { SITE } from "@/data/site";
import { OG_IMAGE, OG_MEDIA } from "@/lib/og";

const description =
  "Use your own Mac from your iPhone or iPad, like a laptop in your pocket. End-to-end encrypted, no accounts, in development for macOS, iOS and iPadOS.";

export const metadata: Metadata = {
  title: "TapTop",
  description,
  alternates: { canonical: "/taptop" },
  openGraph: {
    title: "TapTop",
    description,
    url: "/taptop",
    ...OG_MEDIA,
  },
  twitter: {
    card: "summary_large_image",
    title: "TapTop",
    description,
    creator: SITE.xHandle,
    images: [OG_IMAGE],
  },
};

const PRIVACY_POINTS = [
  {
    icon: KeyRound,
    title: "End-to-end encrypted",
    body: "Every session is end-to-end encrypted. Keys are created on your devices and never leave them.",
  },
  {
    icon: Lock,
    title: "Only your paired device",
    body: "Your screen, keystrokes and clipboard go only to your own paired device.",
  },
  {
    icon: ShieldCheck,
    title: "Zero recording or storage",
    body: "Nothing is recorded, stored or analysed.",
  },
];

const PLATFORMS = [
  { icon: Laptop, label: "macOS 15 or later", role: "Mac menu-bar app" },
  { icon: Smartphone, label: "iOS 18 or later, including iPhone Duo", role: "iPhone & foldable client" },
  { icon: Tablet, label: "iPadOS 18 or later", role: "iPad client" },
];

export default function TapTopPage() {
  return (
    <TapTopShell activePage="home">
      <div className="space-y-16 pb-8 pt-6 sm:space-y-24 sm:pt-8">
        {/* Hero */}
        <section className="space-y-1 sm:space-y-1.5">
          <div className="relative z-10 mx-auto max-w-3xl space-y-2 text-center sm:space-y-2.5">
            <h1
              id="taptop-hero-title"
              className="text-4xl font-bold tracking-[-0.045em] text-[#F2F5FA] sm:text-5xl lg:text-6xl"
            >
              TapTop
            </h1>

            <p className="mx-auto max-w-3xl text-balance text-base leading-relaxed text-[#9AA4B2] sm:text-lg sm:leading-7">
              Use your own Mac from your iPhone or iPad, like a laptop in your pocket.
            </p>
          </div>

          <div className="-mt-2 sm:-mt-4">
            <TapTopShowcase />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 sm:pt-6">
            <div className="inline-flex h-10 items-center gap-2 rounded-full border border-white/[0.1] bg-[#121826]/90 px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <span className="h-2 w-2 rounded-full bg-[#3EDC81] shadow-[0_0_8px_rgba(62,220,129,0.8)]" />
              <span className="taptop-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#9AA4B2]">
                In development · Private testing
              </span>
            </div>

            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-full border border-white/[0.1] bg-[#121826]/80 px-4 text-xs font-medium text-[#9AA4B2] opacity-85 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:text-sm"
            >
              <span className="h-2 w-2 rounded-full bg-[#5B9DFF]" aria-hidden />
              TestFlight beta — coming soon
            </button>
          </div>
        </section>

        {/* How it works — bento grid */}
        <section className="space-y-6">
          <div className="space-y-2">
            <p className="taptop-mono text-xs uppercase tracking-[0.14em] text-[#F5B83D]">
              How it works
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#F2F5FA] sm:text-4xl">
              Your Mac, adapted to the screen in your hand.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Card 1: Menu-bar app */}
            <article className="flex flex-col justify-between gap-6 rounded-[20px] border border-white/[0.08] bg-[#121826] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="rounded-xl border border-white/[0.07] bg-[#0D1320] p-3.5">
                <div className="flex items-center justify-between text-[11px] text-[#6B7686]">
                  <span className="taptop-mono">macOS Menu Bar</span>
                  <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#1A2333] px-2.5 py-1 text-[#F2F5FA]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3EDC81]" />
                    <span className="font-medium">TapTop</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#F2F5FA]">
                  Menu-bar app on your Mac
                </h3>
                <p className="text-sm leading-6 text-[#9AA4B2]">
                  A small menu-bar app runs on your Mac. Your iPhone or iPad shows the Mac&apos;s
                  screen and sends your taps, pointer and keyboard input back.
                </p>
              </div>
            </article>

            {/* Card 2: Display resize + restore */}
            <article className="flex flex-col justify-between gap-6 rounded-[20px] border border-white/[0.08] bg-[#121826] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="flex items-center justify-center gap-3 rounded-xl border border-white/[0.07] bg-[#0D1320] p-3.5">
                <div className="flex h-10 w-16 items-center justify-center rounded-md border border-white/[0.12] bg-[#1A2333] text-[10px] text-[#6B7686]">
                  Mac
                </div>
                <MonitorSmartphone className="h-4 w-4 text-[#F5B83D]" aria-hidden />
                <div className="flex h-10 w-12 items-center justify-center rounded-md border border-[#F5B83D]/50 bg-[#1A2333] text-[10px] font-medium text-[#F5B83D]">
                  Fit
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#F2F5FA]">
                  Readable on a phone, restored when done
                </h3>
                <p className="text-sm leading-6 text-[#9AA4B2]">
                  The Mac resizes its display to fit your phone, so text stays readable, and
                  restores everything when you&apos;re done.
                </p>
              </div>
            </article>

            {/* Card 3: iPhone Duo laptop mode */}
            <article className="flex flex-col justify-between gap-6 rounded-[20px] border border-white/[0.08] bg-[#121826] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="flex items-center justify-center rounded-xl border border-white/[0.07] bg-[#0D1320] p-3.5">
                <div className="w-36 overflow-hidden rounded-lg border border-white/[0.12] bg-[#121826]">
                  <div className="flex h-7 items-center justify-center bg-[#1A2333] text-[10px] font-medium text-[#F2F5FA]">
                    Mac screen
                  </div>
                  <div className="h-[2px] bg-[#F5B83D]/70" />
                  <div className="grid grid-cols-5 gap-1 bg-[#141C2B] p-1.5">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <span
                        key={index}
                        className="h-2.5 rounded-[3px] bg-[#232D3F]"
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#F2F5FA]">
                  Laptop mode on iPhone Duo
                </h3>
                <p className="text-sm leading-6 text-[#9AA4B2]">
                  On iPhone Duo in laptop mode, the Mac&apos;s screen sits above the fold with a
                  keyboard below.
                </p>
              </div>
            </article>

            {/* Card 4: Pair once by QR */}
            <article className="flex flex-col justify-between gap-6 rounded-[20px] border border-white/[0.08] bg-[#121826] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0D1320] p-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5B83D]/40 bg-[#F5B83D]/10 text-[#F5B83D]">
                    <QrCode className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="text-left">
                    <p className="text-xs font-medium text-[#F2F5FA]">Scan once in person</p>
                    <p className="taptop-mono text-[10px] text-[#6B7686]">No accounts · No sign-up</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#3EDC81]/12 px-2.5 py-1 text-[10px] font-medium text-[#3EDC81]">
                  Paired
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#F2F5FA]">
                  Pair once by QR code
                </h3>
                <p className="text-sm leading-6 text-[#9AA4B2]">
                  You pair once, in person, by scanning a QR code shown on your Mac. There are no
                  accounts and no sign-up.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Privacy & security */}
        <section className="overflow-hidden rounded-[24px] border border-[#3EDC81]/20 bg-[#121826] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="taptop-mono text-xs uppercase tracking-[0.14em] text-[#3EDC81]">
                Privacy &amp; security
              </p>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#F2F5FA]">
                Private by design.
              </h2>
            </div>
            <Link
              href="/taptop/privacy"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/[0.12] bg-[#1A2333] px-4 py-2.5 text-sm font-medium text-[#F2F5FA] transition hover:border-white/[0.24] hover:bg-[#232D3F] sm:self-auto"
              data-cuelume-hover="whisper"
              data-cuelume-press="tick"
            >
              Read the TapTop privacy policy
              <ArrowRight className="h-4 w-4 text-[#F5B83D]" aria-hidden />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PRIVACY_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <div
                  key={point.title}
                  className="rounded-2xl border border-white/[0.06] bg-[#0D1320]/80 p-5"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#3EDC81]/12 text-[#3EDC81]">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-[#F2F5FA]">{point.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#9AA4B2]">{point.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Platforms & status */}
        <section className="grid gap-4 md:grid-cols-5">
          <div className="space-y-4 rounded-[20px] border border-white/[0.08] bg-[#121826] p-6 md:col-span-3">
            <p className="taptop-mono text-xs uppercase tracking-[0.14em] text-[#5B9DFF]">
              Platforms
            </p>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#F2F5FA]">
              System requirements
            </h2>
            <ul className="divide-y divide-white/[0.06]">
              {PLATFORMS.map((platform) => {
                const Icon = platform.icon;
                return (
                  <li key={platform.label} className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1A2333] text-[#F5B83D]">
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <div>
                        <p className="text-sm font-medium text-[#F2F5FA]">{platform.label}</p>
                        <p className="text-xs text-[#6B7686]">{platform.role}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-[20px] border border-white/[0.08] bg-[#121826] p-6 md:col-span-2">
            <div className="space-y-3">
              <p className="taptop-mono text-xs uppercase tracking-[0.14em] text-[#F5B83D]">
                Status
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#F2F5FA]">
                In development
              </h2>
              <p className="text-sm leading-6 text-[#9AA4B2]">
                In private testing now. TapTop will appear on the App Store as{" "}
                <span className="font-medium text-[#F2F5FA]">TapTop: Remote Desktop</span>.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#0D1320] px-4 py-3">
              <p className="taptop-mono text-[11px] text-[#6B7686]">
                Native macOS, iOS &amp; iPadOS · End-to-end encrypted
              </p>
            </div>
          </div>
        </section>

        {/* Support */}
        <section
          id="support"
          className="rounded-[24px] border border-white/[0.1] bg-gradient-to-br from-[#141C2D] to-[#101624] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <p className="taptop-mono text-xs uppercase tracking-[0.14em] text-[#F5B83D]">
                Support
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#F2F5FA] sm:text-3xl">
                Questions or need help with TapTop?
              </h2>
              <p className="max-w-xl text-sm leading-6 text-[#9AA4B2]">
                Email me directly at{" "}
                <a
                  href={`mailto:${SITE.email}`}
                  className="font-medium text-[#F2F5FA] underline decoration-[#F5B83D]/60 underline-offset-4 transition hover:text-[#F5B83D]"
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
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#F5B83D] px-5 text-sm font-semibold text-[#0A0F18] transition hover:bg-[#f7c459]"
                data-cuelume-hover="whisper"
                data-cuelume-press="tick"
              >
                <Mail className="h-4 w-4" aria-hidden />
                Email support
              </a>
              <Link
                href="/taptop/privacy"
                className="inline-flex h-12 items-center rounded-xl border border-white/[0.12] bg-[#1A2333] px-5 text-sm font-medium text-[#F2F5FA] transition hover:border-white/[0.24] hover:bg-[#232D3F]"
                data-cuelume-hover="whisper"
                data-cuelume-press="tick"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </section>
      </div>
    </TapTopShell>
  );
}
