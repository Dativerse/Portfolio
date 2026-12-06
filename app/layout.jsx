import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { ogImage, seo, site } from "@/data/site";
import BookingDialog from "@/components/ui/BookingDialog";
import "./globals.css";

// All three fonts are used above the fold (body, headline, and the mono hero
// eyebrow), so all are preloaded: measured with Lighthouse, not preloading the
// mono font delayed first paint (0.76s → 1.06s on simulated mobile).
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });

const { title, description } = seo;

// Generated at build time: the share image (app/og-image.png/route.jsx), the
// iOS icon (app/apple-touch-icon.png/route.jsx), robots.txt, sitemap.xml and
// the web manifest (app/robots.js, app/sitemap.js, app/manifest.js).
export const metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  applicationName: site.brand,
  authors: [{ name: site.name, url: site.linkedin }],
  creator: site.name,
  publisher: site.brand,
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.brand,
    title,
    description,
    locale: "en_US",
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport = {
  themeColor: "#0e1116",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. Grammarly) inject attributes into
    // <html>/<body> before React hydrates. This only silences attribute diffs on these two tags.
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body id="top" suppressHydrationWarning>
        {children}
        <BookingDialog />
      </body>
    </html>
  );
}
