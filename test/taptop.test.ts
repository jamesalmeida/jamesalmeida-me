import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { SITE } from "@/data/site";
import nextConfig from "@/next.config";

const siteMenu = readFileSync(join(process.cwd(), "components", "site-menu.tsx"), "utf8");
const knowledge = readFileSync(join(process.cwd(), "data", "knowledge.md"), "utf8");

describe("Elseware (formerly TapTop) redirects to elseware.link", () => {
  it("permanently redirects /taptop, /elseware and subpaths to https://elseware.link", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];

    expect(redirects).toContainEqual({
      source: "/taptop",
      destination: "https://elseware.link",
      permanent: true,
    });
    expect(redirects).toContainEqual({
      source: "/taptop/privacy",
      destination: "https://elseware.link/privacy",
      permanent: true,
    });
    expect(redirects).toContainEqual({
      source: "/taptop/:path*",
      destination: "https://elseware.link/:path*",
      permanent: true,
    });
    expect(redirects).toContainEqual({
      source: "/elseware",
      destination: "https://elseware.link",
      permanent: true,
    });
    expect(redirects).toContainEqual({
      source: "/elseware/privacy",
      destination: "https://elseware.link/privacy",
      permanent: true,
    });
    expect(redirects).toContainEqual({
      source: "/elseware/:path*",
      destination: "https://elseware.link/:path*",
      permanent: true,
    });
  });

  it("removes TapTop routes from the sitemap and deletes moved page files", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).not.toContain(`${SITE.url}/taptop`);
    expect(urls).not.toContain(`${SITE.url}/taptop/privacy`);
    expect(existsSync(join(process.cwd(), "app", "taptop"))).toBe(false);
    expect(existsSync(join(process.cwd(), "components", "taptop-showcase.tsx"))).toBe(false);
    expect(existsSync(join(process.cwd(), "lib", "taptop-screen-canvas.ts"))).toBe(false);
    expect(existsSync(join(process.cwd(), "public", "models", "taptop"))).toBe(false);
  });

  it("keeps TapTop and Elseware isolated from the main consulting site navigation and chat knowledge", () => {
    expect(siteMenu).not.toMatch(/taptop|elseware/i);
    expect(knowledge).not.toMatch(/taptop|elseware/i);
  });
});
