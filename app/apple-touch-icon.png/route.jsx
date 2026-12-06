import { ImageResponse } from "next/og";

// GET /apple-touch-icon.png — home-screen icon for iOS (PNG, since Apple
// ignores SVG icons). Built statically; iOS also requests this path by default.
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0e1116" }}>
        <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#3ddd97" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.5 21.5 12 12 21.5 2.5 12Z" />
          <path d="m8.25 12.25 2.5 2.5 5-5.25" />
        </svg>
      </div>
    ),
    { width: 180, height: 180 },
  );
}
