import type { NextConfig } from "next";

// The main address comes from NEXT_PUBLIC_SITE_URL (https://sudhanva-sneha.com in production).
// Every other address this service answers on forwards there, keeping the path,
// so links already sent on the old railway.app address keep working.
const OTHER_HOSTS = ["sudhanva-sneha.com", "www.sudhanva-sneha.com", "sneha-sudhanva.up.railway.app"];
const main = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : null;

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    if (!main || main.hostname !== "sudhanva-sneha.com") return [];
    return OTHER_HOSTS.filter((host) => host !== main.host).map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: `${main.origin}/:path*`,
      permanent: false,
    }));
  },
};

export default nextConfig;
