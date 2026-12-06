import { site } from "@/data/site";

export const dynamic = "force-static";

/** /robots.txt — allow all crawlers and point them at the sitemap. */
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
