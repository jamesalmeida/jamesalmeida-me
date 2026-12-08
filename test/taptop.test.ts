import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { SITE } from "@/data/site";

const taptopPage = readFileSync(join(process.cwd(), "app", "taptop", "page.tsx"), "utf8");
const taptopPrivacyPage = readFileSync(
  join(process.cwd(), "app", "taptop", "privacy", "page.tsx"),
  "utf8",
);

describe("TapTop pages and sitemap", () => {
  it("lists both TapTop pages in the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${SITE.url}/taptop`);
    expect(urls).toContain(`${SITE.url}/taptop/privacy`);
  });

  it("includes required metadata and content on /taptop without pricing, dates or App Store links", () => {
    expect(taptopPage).toContain('canonical: "/taptop"');
    expect(taptopPage).toContain("...OG_MEDIA");
    expect(taptopPage).toContain(
      "Use your own Mac from your iPhone or iPad, like a laptop in your pocket.",
    );
    expect(taptopPage).toContain("TapTop: Remote Desktop");
    expect(taptopPage).toContain("In development");
    expect(taptopPage).toContain("macOS 15 or later");
    expect(taptopPage).toContain("iOS 18 or later");
    expect(taptopPage).toContain("iPadOS 18 or later");
    expect(taptopPage).toContain("iPhone Duo");
    expect(taptopPage).toContain("/taptop/privacy");
    expect(taptopPage).toContain("mailto:${SITE.email}");
    expect(taptopPage).not.toMatch(/apps\.apple\.com/i);
    expect(taptopPage).not.toMatch(/\$\d/);
    expect(taptopPage).not.toMatch(/waitlist|sign up for updates/i);
  });

  it("includes required disclosures, effective date and support contact on /taptop/privacy", () => {
    expect(taptopPrivacyPage).toContain('canonical: "/taptop/privacy"');
    expect(taptopPrivacyPage).toContain("...OG_MEDIA");
    expect(taptopPrivacyPage).toMatch(/Effective date:/);
    expect(taptopPrivacyPage).toContain("mailto:${SITE.email}");
    expect(taptopPrivacyPage).toMatch(/no accounts and no sign-up/i);
    expect(taptopPrivacyPage).toMatch(/end-to-end encrypted/i);
    expect(taptopPrivacyPage).toMatch(/Keychain/);
    expect(taptopPrivacyPage).toMatch(/Local Network/);
    expect(taptopPrivacyPage).toMatch(/off by default/i);
    expect(taptopPrivacyPage).toMatch(/update this privacy policy/i);
  });
});
