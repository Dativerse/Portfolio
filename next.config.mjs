/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static Site Generation: `next build` emits a fully static site into ./out
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
