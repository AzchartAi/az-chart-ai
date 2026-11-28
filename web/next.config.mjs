/** @type {import('next').NextConfig} */
const basePath = '/app-next';

const nextConfig = {
  output: 'export',
  basePath,
  assetPrefix: basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
  trailingSlash: true,
  turbopack: { root: process.cwd() },
};

export default nextConfig;
