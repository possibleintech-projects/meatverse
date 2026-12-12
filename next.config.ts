import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Media is already optimised and served by ImageKit, so Next does not re-encode it.
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
