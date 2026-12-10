import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // The community feed is retired for now; send old links home. Temporary (307) so it can return later.
  async redirects() {
    return [
      { source: "/community/:path*", destination: "/", permanent: false },
      // Sign-in is admin-only now; public profiles are gone.
      { source: "/profile", destination: "/", permanent: false },
      { source: "/user/:path*", destination: "/", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
