/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
        port: "",
        pathname: "**",
      },
    ],
  },
  // Links shared before the redesign still point to the old image route.
  async redirects() {
    return [
      {
        source: "/api/og",
        destination: "/opengraph-image.png",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
