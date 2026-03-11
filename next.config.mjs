/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['three'],
  images: {
    remotePatterns: [{ hostname: 'unpkg.com' }],
  },
};

export default nextConfig;
