const isStandalone = process.env.NEXT_BUILD_STANDALONE === "true";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Output mode standalone allows us to compile Next.js to a simple server.js
  // file that you can deploy in Docker or any other environment. Storyden's
  // API can start this server directly by invoking node based on configuration
  // via `RUN_FRONTEND="server.js"` which is pre-set in the Dockerfile.
  output: isStandalone ? "standalone" : undefined,
  reactStrictMode: true,
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  experimental: {
    devtoolSegmentExplorer: true,
  },
};

module.exports = nextConfig;
