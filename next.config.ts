import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  basePath: process.env.NODE_ENV === 'production' ? '/contractor-invoice-tool' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/contractor-invoice-tool/' : '',
};

export default nextConfig;
