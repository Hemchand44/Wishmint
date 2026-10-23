import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const BASE_URL =
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://birthdayfilm.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/p/", "/studio", "/create"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
