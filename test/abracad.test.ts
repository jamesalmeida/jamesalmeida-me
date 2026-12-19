import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { SITE } from "@/data/site";
import nextConfig from "@/next.config";

const siteMenu = readFileSync(join(process.cwd(), "components", "site-menu.tsx"), "utf8");
const knowledge = readFileSync(join(process.cwd(), "data", "knowledge.md"), "utf8");

describe("AbraCAD redirect to abracad.xyz", () => {
  it("permanently redirects /abracad and subpaths to https://abracad.xyz", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];

    expect(redirects).toContainEqual({
      source: "/abracad",
      destination: "https://abracad.xyz",
      permanent: true,
    });
    expect(redirects).toContainEqual({
      source: "/abracad/privacy",
      destination: "https://abracad.xyz/privacy",
      permanent: true,
    });
    expect(redirects).toContainEqual({
      source: "/abracad/:path*",
      destination: "https://abracad.xyz/:path*",
      permanent: true,
    });
  });

  it("removes AbraCAD routes from the sitemap and deletes moved page files", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).not.toContain(`${SITE.url}/abracad`);
    expect(urls).not.toContain(`${SITE.url}/abracad/privacy`);
    expect(existsSync(join(process.cwd(), "app", "abracad"))).toBe(false);
    expect(existsSync(join(process.cwd(), "components", "abracad-showcase.tsx"))).toBe(false);
  });

  it("keeps AbraCAD isolated from the main consulting site navigation and chat knowledge", () => {
    expect(siteMenu).not.toMatch(/abracad/i);
    expect(knowledge).not.toMatch(/abracad/i);
  });
});
