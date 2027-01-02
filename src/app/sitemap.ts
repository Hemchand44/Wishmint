import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/blog/articles";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? "https://wishmint.in";

// Stable last-modified date reflecting actual content deployment date
const LAST_MODIFIED = new Date("2026-12-20T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();
  const latestArticleDate = articles
    .map((article) => article.updatedAt || article.publishedAt)
    .sort()
    .at(-1);
  const articleEntries: MetadataRoute.Sitemap = articles.map(
    (article) => ({
      url: `${BASE_URL}/blog/${article.slug}`,
      lastModified: new Date(
        `${article.updatedAt || article.publishedAt}T00:00:00.000Z`
      ),
      changeFrequency: "monthly",
      priority: 0.7,
    })
  );

  return [
    {
      url: `${BASE_URL}`,
      lastModified: new Date("2027-01-01T00:00:00.000Z"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/long-distance-birthday-surprise`,
      lastModified: new Date("2026-12-21T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...[
      "/birthday-surprise-for-girlfriend",
      "/birthday-surprise-for-boyfriend",
      "/birthday-surprise-for-best-friend",
    ].map((path) => ({
      url: `${BASE_URL}${path}`,
      lastModified: new Date("2026-12-31T00:00:00.000Z"),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    {
      url: `${BASE_URL}/long-distance-new-year-surprise`,
      lastModified: new Date("2026-12-28T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/new-year`,
      lastModified: new Date("2026-12-29T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/anniversary-surprise`,
      lastModified: new Date("2027-01-01T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/sorry-surprise`,
      lastModified: new Date("2027-01-01T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/valentine`,
      lastModified: new Date("2027-01-02T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/birthday-message-generator`,
      lastModified: new Date("2026-12-28T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date(`${latestArticleDate}T00:00:00.000Z`),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...articleEntries,
    {
      url: `${BASE_URL}/privacy`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/refund`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
