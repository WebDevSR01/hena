import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The design system is consumed from source so tokens and components stay
  // editable in one place while both apps are in build.
  transpilePackages: ["@hena/ui"],
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
