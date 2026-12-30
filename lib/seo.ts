import type { Metadata } from "next";
import { company, site } from "./site";
export function metadataFor(
  title: string,
  description: string,
  path: string,
): Metadata {
  const full = title + " | " + company;
  const images = [
    { url: site + "/share.png", width: 1200, height: 630, alt: company },
  ];
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: company,
      url: path,
      title: full,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}
