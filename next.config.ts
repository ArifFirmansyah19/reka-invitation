import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tombol bulat Next.js menutupi tombol Menu di HP saat npm run dev
  devIndicators: false,
  allowedDevOrigins: ["10.171.146.38"],
};

export default nextConfig;
