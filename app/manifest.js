import { seo, site } from "@/data/site";

export const dynamic = "force-static";

/** Web app manifest (/manifest.webmanifest): name, colours and icons for install / home screen. */
export default function manifest() {
  return {
    name: seo.title,
    short_name: site.brand,
    description: seo.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0e1116",
    theme_color: "#0e1116",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
