import type { NextConfig } from "next";

import { withBetterStack } from "@logtail/next";

import { env } from "./src/env";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  productionBrowserSourceMaps: true,
  ...(env.NODE_ENV === "development" && {
    logging: {
      fetches: {
        fullUrl: true,
      },
    },
  }),
};

export default withBetterStack(nextConfig);
