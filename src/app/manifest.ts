import type { MetadataRoute } from "next";

/** Lets travellers add the companion to their home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SOTC Journey (concept prototype)",
    short_name: "Journey",
    description: "An interactive travel companion concept. Not an official SOTC product.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f3ec",
    theme_color: "#0e1420",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
