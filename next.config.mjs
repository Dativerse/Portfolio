/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static Site Generation: `next build` emits a fully static site into ./out
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  experimental: {
    // Put the (small, Tailwind) stylesheet inside the HTML, so first-time
    // visitors don't wait on a separate render-blocking CSS request. Measured on
    // the live site: a cold-cache CSS fetch from Cloudflare once took 2.8s and
    // held the whole page blank.
    inlineCss: true,
  },
};

export default nextConfig;
