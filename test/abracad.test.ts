import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { SITE } from "@/data/site";

const abracadPage = readFileSync(join(process.cwd(), "app", "abracad", "page.tsx"), "utf8");
const abracadPrivacyPage = readFileSync(
  join(process.cwd(), "app", "abracad", "privacy", "page.tsx"),
  "utf8",
);
const siteMenu = readFileSync(join(process.cwd(), "components", "site-menu.tsx"), "utf8");
const knowledge = readFileSync(join(process.cwd(), "data", "knowledge.md"), "utf8");

describe("AbraCAD pages and sitemap", () => {
  it("lists both AbraCAD pages in the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${SITE.url}/abracad`);
    expect(urls).toContain(`${SITE.url}/abracad/privacy`);
  });

  it("includes required metadata and factual product copy on /abracad without pricing, dates, App Store links or waitlists", () => {
    expect(abracadPage).toContain('canonical: "/abracad"');
    expect(abracadPage).toContain("...OG_MEDIA");
    expect(abracadPage).toContain("Speak it. Print it.");
    expect(abracadPage).toContain("OpenAI");
    expect(abracadPage).toContain("Anthropic Claude");
    expect(abracadPage).toContain("Google Gemini");
    expect(abracadPage).toContain("Instant Local");
    expect(abracadPage).toContain("ISO / Front /");
    expect(abracadPage).toContain("Sculta");
    expect(abracadPage).toContain("OpenCASCADE");
    expect(abracadPage).toContain(".STEP");
    expect(abracadPage).toContain(".3MF");
    expect(abracadPage).toContain(".STL");
    expect(abracadPage).toContain(".GLB");
    expect(abracadPage).toContain(".SVG");
    expect(abracadPage).toContain("In development");
    expect(abracadPage).toContain("/abracad/privacy");
    expect(abracadPage).toContain("mailto:${SITE.email}");

    expect(abracadPage).not.toMatch(/apps\.apple\.com/i);
    expect(abracadPage).not.toMatch(/\$\d/);
    expect(abracadPage).not.toMatch(/waitlist|sign up for updates|newsletter/i);
    expect(abracadPage).not.toMatch(/<form\b/i);
  });

  it("includes required disclosures, effective date, cross-link and support contact on /abracad/privacy", () => {
    expect(abracadPrivacyPage).toContain('canonical: "/abracad/privacy"');
    expect(abracadPrivacyPage).toContain("...OG_MEDIA");
    expect(abracadPrivacyPage).toMatch(/Effective date:/);
    expect(abracadPrivacyPage).toContain('href="/privacy"');
    expect(abracadPrivacyPage).toContain("mailto:${SITE.email}");
    expect(abracadPrivacyPage).toMatch(/no sign-up and no user account/i);
    expect(abracadPrivacyPage).toMatch(/WASM/);
    expect(abracadPrivacyPage).toContain("localStorage");
    expect(abracadPrivacyPage).toContain("IndexedDB");
    expect(abracadPrivacyPage).toMatch(/Instant Local/i);
    expect(abracadPrivacyPage).toContain("OpenAI");
    expect(abracadPrivacyPage).toContain("Anthropic Claude");
    expect(abracadPrivacyPage).toContain("Google Gemini");
    expect(abracadPrivacyPage).toMatch(/does not collect analytics/i);
    expect(abracadPrivacyPage).toMatch(/update\s+this privacy policy/i);
  });

  it("keeps AbraCAD isolated from the main consulting site navigation and chat knowledge", () => {
    expect(siteMenu).not.toMatch(/abracad/i);
    expect(knowledge).not.toMatch(/abracad/i);
  });
});
