import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "বরিশাল কমিউনিটি",
    short_name: "বরিশাল",
    description: "লঞ্চ, বাস, ডাক্তার ও জরুরি তথ্য — বরিশালের প্রতিদিনের তথ্যবোর্ড",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#0A5C45",
    lang: "bn",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
