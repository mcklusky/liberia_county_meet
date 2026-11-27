import type { MetadataRoute } from "next";

/** Lets fans install the site as an app ("Add to Home Screen"), with the meet's flame logo as the icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "National County Sports Meet",
    short_name: "County Meet",
    description: "Fixtures, live scores, tables and tickets for the National County Sports Meet in Liberia.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#061a33",
    theme_color: "#061a33",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
