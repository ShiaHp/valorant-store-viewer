/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // valorant-api.com hosts skin/bundle artwork (CORS-friendly, no auth).
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "media.valorant-api.com" },
      { protocol: "https", hostname: "valorant-api.com" },
    ],
  },
};

export default nextConfig;
