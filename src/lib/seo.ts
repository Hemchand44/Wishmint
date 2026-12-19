import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? "https://wishmint.in";

export const DEFAULT_OG_IMAGE = {
  url: "/og-image.png",
  width: 1376,
  height: 768,
  type: "image/jpeg",
  alt: "WishMint — Long distance birthday surprise film with a wax-sealed envelope",
} as const;

export const HOMEPAGE_KEYWORDS: string[] = [
  "long distance birthday surprise",
  "surprise happy birthday",
  "long distance birthday ideas",
  "ldr birthday surprise ideas",
  "long distance birthday wishes for best friend",
  "long distance birthday for husband",
  "long distance birthday for boyfriend",
  "long distance birthday for girlfriend",
  "long distance birthday wishes",
  "long distance birthday for sister",
  "long distance birthday for brother",
  "long distance birthday for love",
  "long distance birthday for friends",
  "long distance birthday surprises ideas for her",
  "long distance birthday gift ideas",
  "birthday wishes",
  "birthday wishes for friend",
  "birthday wishes for best friend girl",
  "wishmint",
];

type OpenGraphInput = {
  title: string;
  description: string;
  url: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  images?: NonNullable<Metadata["openGraph"]>["images"];
};

/**
 * Builds complete Open Graph metadata so subpages never lose siteName, locale, or image fallbacks
 * during Next.js shallow metadata merging.
 */
export function buildOpenGraph({
  title,
  description,
  url,
  type = "website",
  publishedTime,
  modifiedTime,
  section,
  images = [DEFAULT_OG_IMAGE],
}: OpenGraphInput): NonNullable<Metadata["openGraph"]> {
  if (type === "article") {
    return {
      type: "article",
      url,
      siteName: "WishMint",
      locale: "en_IN",
      title,
      description,
      publishedTime,
      modifiedTime,
      section,
      images,
    };
  }

  return {
    type: "website",
    url,
    siteName: "WishMint",
    locale: "en_IN",
    title,
    description,
    images,
  };
}

type TwitterInput = {
  title: string;
  description: string;
  images?: string[];
};

/** Builds consistent Twitter summary_large_image card metadata. */
export function buildTwitterCard({
  title,
  description,
  images = [DEFAULT_OG_IMAGE.url],
}: TwitterInput): NonNullable<Metadata["twitter"]> {
  return {
    card: "summary_large_image",
    title,
    description,
    images,
  };
}
