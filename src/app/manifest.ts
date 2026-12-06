import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "247 Detailing",
    short_name: "247 Detailing",
    description: "Mobile car valeting and detailing from Colindale, NW9, across London.",
    start_url: "/",
    display: "standalone",
    background_color: "#070707",
    theme_color: "#070707",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/logo.png", sizes: "1024x1024", type: "image/png", purpose: "any" },
    ],
  };
}
