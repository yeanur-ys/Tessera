import type { NextConfig } from "next";

// Static export: the Round 1 mockup has no server. Every screen is prerendered HTML + JSON.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Don't generate AGENTS.md / upgrade-reminder files in the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
