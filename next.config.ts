import type { NextConfig } from "next";

const basePath = process.env.AROMA_PAGES_BASE_PATH;
const nextConfig: NextConfig = basePath
  ? {
      basePath,
      output: "export",
      typescript: { tsconfigPath: "tsconfig.pages.json" },
    }
  : {};

export default nextConfig;
