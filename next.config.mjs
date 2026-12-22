/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      // Sellers may paste image links from any https host; uploads go to ImgBB (i.ibb.co)
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
