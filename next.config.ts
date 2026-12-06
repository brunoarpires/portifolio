import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 95],
  },
  async redirects() {
    return [
      {
        // www.brunopires.dev.br → https://brunopires.dev.br, mantendo o caminho
        source: "/:path*",
        has: [{ type: "host", value: "www.brunopires.dev.br" }],
        destination: "https://brunopires.dev.br/:path*",
        statusCode: 308,
      },
    ];
  },
};

export default nextConfig;
