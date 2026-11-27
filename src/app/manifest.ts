import type { MetadataRoute } from "next";
import en from "@/i18n/dictionaries/en";

/** Web App Manifest — makes ELYSIUM installable on iOS, Android and desktop. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ELYSIUM",
    short_name: "ELYSIUM",
    description: en.meta.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    // Matches the intro splash, so launch → splash → intro is seamless.
    background_color: "#070606",
    theme_color: "#070606",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
