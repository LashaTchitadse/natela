import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker/droplet deploy-ისთვის — მსუბუქი standalone server
  output: "standalone",
  // ngrok tunnel-ისთვის — cross-origin dev resources-ის დაშვება
  allowedDevOrigins: ["panlogistical-uninebriating-nova.ngrok-free.dev"],
};

export default nextConfig;
