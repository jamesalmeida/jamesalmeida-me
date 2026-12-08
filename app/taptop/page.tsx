import type { Metadata } from "next";
import Link from "next/link";
import { SitePageShell } from "@/components/site-page-shell";
import { SITE } from "@/data/site";
import { OG_IMAGE, OG_MEDIA } from "@/lib/og";

const serif =
  "font-['Iowan_Old_Style','Palatino_Linotype','Book_Antiqua',Georgia,serif]";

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

const HOW_IT_WORKS = [
  {
    title: "Menu-bar app on your Mac",
    body: "A small menu-bar app runs on your Mac. Your iPhone or iPad shows the Mac's screen and sends your taps, pointer and keyboard input back.",
  },
  {
    title: "Sized for your phone",
    body: "The Mac resizes its display to fit your phone, so text stays readable, and restores everything when you're done.",
  },
  {
    title: "Laptop mode on iPhone Duo",
    body: "On iPhone Duo in laptop mode, the Mac's screen sits above the fold with a keyboard below.",
  },
  {
    title: "Pair once by QR code",
    body: "You pair once, in person, by scanning a QR code shown on your Mac. There are no accounts and no sign-up.",
  },
];

const PRIVACY_POINTS = [
  "Every session is end-to-end encrypted. Keys are created on your devices and never leave them.",
  "Your screen, keystrokes and clipboard go only to your own paired device.",
  "Nothing is recorded, stored or analysed.",
];

const PLATFORMS = [
  "macOS 15 or later",
  "iOS 18 or later, including iPhone Duo",
  "iPadOS 18 or later",
];

export default function TapTopPage() {
  return (
    <SitePageShell>
      <article className="space-y-12 pb-16">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="eyebrow text-xs text-[var(--muted)]">TapTop: Remote Desktop</p>
            <span className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--panel)] px-3 py-0.5 text-xs font-medium text-[var(--foreground)]">
              In development
            </span>
          </div>
          <h1 className={`max-w-xl text-4xl tracking-[-0.04em] sm:text-5xl ${serif}`}>TapTop</h1>
          <p className="max-w-2xl text-base leading-7 text-[var(--muted)] sm:text-lg sm:leading-8">
            Use your own Mac from your iPhone or iPad, like a laptop in your pocket.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className={`text-3xl tracking-[-0.03em] ${serif}`}>How it works</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {HOW_IT_WORKS.map((item) => (
              <article
                key={item.title}
                className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--panel)] p-5"
              >
                <h3 className="text-sm font-medium">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className={`text-3xl tracking-[-0.03em] ${serif}`}>Privacy and security</h2>
          <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--panel)] p-6">
            <ul className="list-disc space-y-2.5 pl-5 text-sm leading-6 text-[var(--muted)] sm:text-base sm:leading-7">
              {PRIVACY_POINTS.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className="mt-5">
              <Link
                href="/taptop/privacy"
                className="text-sm font-medium text-[var(--foreground)] underline underline-offset-4 transition hover:opacity-75"
                data-cuelume-hover="whisper"
                data-cuelume-press="tick"
              >
                Read the TapTop privacy policy
              </Link>
            </p>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-3 rounded-[1.5rem] border border-[var(--border)] bg-[var(--panel)] p-5">
            <h2 className={`text-2xl tracking-[-0.03em] ${serif}`}>Platforms</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-[var(--muted)]">
              {PLATFORMS.map((platform) => (
                <li key={platform}>{platform}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-3 rounded-[1.5rem] border border-[var(--border)] bg-[var(--panel)] p-5">
            <h2 className={`text-2xl tracking-[-0.03em] ${serif}`}>Status</h2>
            <p className="text-sm leading-6 text-[var(--muted)]">
              In development, in private testing now. TapTop will appear on the App Store as{" "}
              <span className="text-[var(--foreground)]">TapTop: Remote Desktop</span>.
            </p>
          </div>
        </section>

        <section
          id="support"
          className="space-y-3 rounded-[1.5rem] border border-[var(--border)] bg-[var(--panel)] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.06)]"
        >
          <h2 className={`text-2xl tracking-[-0.03em] sm:text-3xl ${serif}`}>Support</h2>
          <p className="text-sm leading-6 text-[var(--muted)] sm:text-base">
            Questions, feedback, or need help with TapTop? Email me at{" "}
            <a
              href={`mailto:${SITE.email}`}
              className="text-[var(--foreground)] underline underline-offset-4 transition hover:opacity-75"
              data-cuelume-hover="whisper"
              data-cuelume-press="tick"
            >
              {SITE.email}
            </a>
            .
          </p>
          <p className="pt-1 text-sm text-[var(--muted)]">
            <Link
              href="/taptop/privacy"
              className="text-[var(--foreground)] underline-offset-4 hover:underline"
              data-cuelume-hover="whisper"
              data-cuelume-press="tick"
            >
              TapTop Privacy Policy
            </Link>
          </p>
        </section>
      </article>
    </SitePageShell>
  );
}
