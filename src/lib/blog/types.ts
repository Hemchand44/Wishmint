export type BlogTextSegment =
  | { type: "text"; text: string }
  | { type: "link"; text: string; href: string };

export type BlogBlock =
  | { type: "heading"; level: 2 | 3; id: string; text: string }
  | { type: "paragraph"; segments: BlogTextSegment[] }
  | { type: "list"; items: BlogTextSegment[][] }
  | { type: "quote"; text: string }
  | {
      type: "cta";
      eyebrow?: string;
      heading: string;
      body: string;
      buttonLabel: string;
      href: string;
    };

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogFeaturedImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface BlogArticle {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  category: string;
  publishedAt: string; // ISO date YYYY-MM-DD
  updatedAt?: string;
  readingTime: string;
  featuredImage: BlogFeaturedImage;
  primaryKeyword: string;
  secondaryKeywords: string[];
  blocks: BlogBlock[];
  faqs: BlogFaq[];
  relatedSlugs?: string[];
}

export interface BlogTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}
