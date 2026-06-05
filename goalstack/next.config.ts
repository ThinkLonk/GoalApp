import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  // Tauri expects the static files in the `out/` directory
  distDir: "out",
};

export default nextConfig;
