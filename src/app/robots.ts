import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const BASE_URL =
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://wishmint.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/blog", "/privacy", "/terms", "/refund", "/contact"],
        disallow: ["/design-system", "/api/"],
      },
      // AI answer engines (AEO/GEO): explicitly welcome the crawlers that
      // power ChatGPT, Claude, Perplexity and Google AI answers so WishMint
      // can be cited there. Private gift pages stay protected by their
      // noindex header, which crawlers must be able to read.
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
        ],
        allow: ["/"],
        disallow: ["/design-system", "/api/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
