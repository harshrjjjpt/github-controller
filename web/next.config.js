/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Disable server-side features
  reactStrictMode: true,
  swcMinify: false, // Disable SWC minify to avoid bus errors
  // Don't transpile shared package - use local copy instead
  // transpilePackages: ['@github-controller/shared'],
};

module.exports = nextConfig;
