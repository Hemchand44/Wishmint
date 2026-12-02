import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const BASE_URL =
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://wishmint.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/blog", "/privacy", "/terms", "/refund", "/contact"],
        disallow: ["/studio", "/create", "/design-system", "/api/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
