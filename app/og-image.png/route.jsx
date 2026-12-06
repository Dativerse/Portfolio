import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hero, ogImage, seo, site } from "@/data/site";

// GET /og-image.png — share image (og:image / twitter:image) for links posted
// on LinkedIn, X, Slack, iMessage… Rendered once at build time into a static
// PNG with a real .png extension, so any static host serves it as image/png.
// Size and alt text live in `ogImage` (data/site.js), used by app/layout.jsx.
export const dynamic = "force-static";


// Space Grotesk (OFL) from @fontsource, read locally so the build needs no network.
const font = (weight) =>
  readFile(join(process.cwd(), `node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-${weight}-normal.woff`));

export async function GET() {
  const [medium, bold] = await Promise.all([font(500), font(700)]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#0e1116",
          color: "#e6e9f0",
          fontFamily: "Space Grotesk",
          borderBottom: "10px solid #3ddd97",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#3ddd97" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2.5 21.5 12 12 21.5 2.5 12Z" />
            <path d="m8.25 12.25 2.5 2.5 5-5.25" />
          </svg>
          <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: 4 }}>{site.brand.toUpperCase()}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", fontSize: 66, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
          <span>{hero.headline}</span>
          <span style={{ color: "#7d8696" }}>{hero.headlineMuted}</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, fontWeight: 500 }}>
          <span style={{ color: "#3ddd97" }}>{seo.tagline}</span>
          <span style={{ color: "#a3abb8" }}>
            {site.name} · {site.role}
          </span>
        </div>
      </div>
    ),
    {
      width: ogImage.width,
      height: ogImage.height,
      fonts: [
        { name: "Space Grotesk", data: medium, weight: 500, style: "normal" },
        { name: "Space Grotesk", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
