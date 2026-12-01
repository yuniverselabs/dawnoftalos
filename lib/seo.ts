import type { Metadata } from "next";
import { absoluteUrl, SITE_NAME, SOCIAL_IMAGE } from "@/config/site";

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  image = SOCIAL_IMAGE,
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  image?: string;
  index?: boolean;
}): Metadata {
  const canonical = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: index && process.env.VERCEL_ENV !== "preview",
      follow: true,
      googleBot: { index: index && process.env.VERCEL_ENV !== "preview", follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    openGraph: {
      type,
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_US",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: `${title} — ${SITE_NAME}` }],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: imageUrl, alt: `${title} — ${SITE_NAME}` }] },
  };
}
