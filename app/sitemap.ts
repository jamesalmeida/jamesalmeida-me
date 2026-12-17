import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url },
    { url: `${SITE.url}/consulting` },
    { url: `${SITE.url}/about` },
    { url: `${SITE.url}/privacy` },
    { url: `${SITE.url}/taptop` },
    { url: `${SITE.url}/taptop/privacy` },
    { url: `${SITE.url}/abracad` },
    { url: `${SITE.url}/abracad/privacy` },
  ];
}
