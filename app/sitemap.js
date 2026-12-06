import { site } from "@/data/site";

export const dynamic = "force-static";

/** /sitemap.xml — a single-page site; lastModified is the build date. */
export default function sitemap() {
  return [{ url: `${site.url}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
