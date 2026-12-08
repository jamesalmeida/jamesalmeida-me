import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TapTopShell } from "@/components/taptop-shell";
import { SITE } from "@/data/site";
import { OG_IMAGE, OG_MEDIA } from "@/lib/og";

const description =
  "Plain-language privacy policy for the TapTop apps on macOS, iOS and iPadOS: no accounts, end-to-end encrypted sessions, and no developer data collection.";

export const metadata: Metadata = {
  title: "TapTop Privacy Policy",
  description,
  alternates: { canonical: "/taptop/privacy" },
  openGraph: {
    title: "TapTop Privacy Policy",
    description,
    url: "/taptop/privacy",
    ...OG_MEDIA,
  },
  twitter: {
    card: "summary_large_image",
    title: "TapTop Privacy Policy",
    description,
    creator: SITE.xHandle,
    images: [OG_IMAGE],
  },
};

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "No accounts and no data collected",
    body: (
      <>
        <p>
          TapTop has no accounts and no sign-up. You don&apos;t provide an email address, phone
          number or name to use the apps.
        </p>
        <p>
          I collect no personal data from the TapTop apps. There is no tracking, no advertising, and
          no session data sent to me.
        </p>
      </>
    ),
  },
  {
    title: "Screen contents, input and clipboard",
    body: (
      <p>
        Your Mac&apos;s screen, your taps, pointer movement, keystrokes and clipboard are sent only
        between your own paired devices. Every session is end-to-end encrypted, and nothing is
        recorded, stored or analysed by TapTop.
      </p>
    ),
  },
  {
    title: "Pairing and device keys",
    body: (
      <p>
        You pair your devices once, in person, by scanning a QR code shown on your Mac. The
        encryption and device keys are created on your devices, never leave them, and are stored
        locally in the Keychain on each device.
      </p>
    ),
  },
  {
    title: "Local network",
    body: (
      <p>
        TapTop asks for Local Network permission only to find and connect to your own Mac on your
        local network. It is not used to collect information about other devices on your network.
      </p>
    ),
  },
  {
    title: "Analytics and crash reports",
    body: (
      <>
        <p>
          By default, TapTop sends no analytics and no crash reports. Both apps include an opt-in
          setting that is off by default.
        </p>
        <p>
          Only if you choose to enable it—or choose to send feedback from inside the app—are
          anonymous diagnostics sent (such as app version, OS version, device type and redacted
          technical logs). Screen contents, keystrokes, clipboard contents and personal names are
          never included, and you can preview what will be sent before sending.
        </p>
      </>
    ),
  },
  {
    title: "Future internet connections",
    body: (
      <p>
        Connections outside your home network may later go through a connection service to help your
        devices reach each other. That service will only handle encrypted traffic and won&apos;t be
        able to see your screen contents, input or clipboard. I will update this privacy policy
        before that ships.
      </p>
    ),
  },
];

export default function TapTopPrivacyPage() {
  return (
    <TapTopShell activePage="privacy">
      <article className="mx-auto max-w-3xl space-y-10 pb-8 pt-10 sm:pt-14">
        <div className="space-y-6">
          <Link
            href="/taptop"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#121826] px-4 py-2 text-xs font-medium text-[#9AA4B2] transition hover:border-white/[0.2] hover:text-[#F2F5FA]"
            data-cuelume-press="tick"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to TapTop
          </Link>

          <header className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3EDC81]/25 bg-[#3EDC81]/10 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#3EDC81]" aria-hidden />
              <span className="taptop-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#3EDC81]">
                TapTop: Remote Desktop
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-[-0.04em] text-[#F2F5FA] sm:text-5xl">
              TapTop Privacy Policy
            </h1>

            <p className="max-w-2xl text-base leading-7 text-[#9AA4B2]">
              How the TapTop apps for macOS, iOS and iPadOS handle your data, in plain terms.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B7686]">
              <span className="taptop-mono text-[#9AA4B2]">Effective date: December 8, 2026</span>
              <span aria-hidden>·</span>
              <span>
                Covers the TapTop apps only. For this website and its chat, see the{" "}
                <Link
                  href="/privacy"
                  className="text-[#5B9DFF] underline-offset-4 hover:underline"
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
              className="space-y-3 rounded-[20px] border border-white/[0.08] bg-[#121826] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            >
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#F2F5FA] sm:text-2xl">
                {section.title}
              </h2>
              <div className="space-y-3 text-sm leading-6 text-[#9AA4B2] sm:text-[15px] sm:leading-7">
                {section.body}
              </div>
            </section>
          ))}
        </div>

        <section className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-white/[0.1] bg-[#141C2D] p-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#F2F5FA]">Contact</h2>
            <p className="text-sm leading-6 text-[#9AA4B2]">
              Questions about this policy or TapTop support? Email me at{" "}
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
          <a
            href={`mailto:${SITE.email}`}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#F5B83D] px-4 text-sm font-semibold text-[#0A0F18] transition hover:bg-[#f7c459]"
            data-cuelume-hover="whisper"
            data-cuelume-press="tick"
          >
            <Mail className="h-4 w-4" aria-hidden />
            Email support
          </a>
        </section>
      </article>
    </TapTopShell>
  );
}
