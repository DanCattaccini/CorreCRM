import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@correcrm/shared", "@correcrm/db"],
};

export default nextConfig;
