/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  experimental: {
    // Keep server actions payloads generous for AI draft objects.
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  eslint: {
    // Lint is run separately (`npm run lint`); don't fail production builds on
    // style warnings so deploys stay green. Type checking still gates the build.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
