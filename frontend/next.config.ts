import type { NextConfig } from "next";

// Backend (Express) manzili. Production'da BACKEND_URL muhit o'zgaruvchisi bilan almashtiring.
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Brauzer /api/* ga murojaat qiladi, Next uni backendga yo'naltiradi — CORS muammosi yo'q.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
};

export default nextConfig;
