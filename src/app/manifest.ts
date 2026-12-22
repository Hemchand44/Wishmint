import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WishMint — Long Distance Birthday Surprise Films",
    short_name: "WishMint",
    description:
      "Turn photos, a voice note and a letter into a private digital surprise film.",
    start_url: "/",
    display: "standalone",
    background_color: "#FEF9F3",
    theme_color: "#FEF9F3",
    icons: [
      {
        src: "/icon.png",
        sizes: "48x48",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/wishmint-heart-logo.png",
        sizes: "1278x1230",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
