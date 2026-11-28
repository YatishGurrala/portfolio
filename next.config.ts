import type { NextConfig } from "next";

import { getConfiguredLegacyRedirects } from "./lib/redirects";

const nextConfig: NextConfig = {
  async redirects() {
    return getConfiguredLegacyRedirects();
  },
};

export default nextConfig;
