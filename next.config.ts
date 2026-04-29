import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Resolves monorepo / multi-lockfile cases where Turbopack picks the wrong root. */
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: projectRoot,
  },
};

export default nextConfig;
