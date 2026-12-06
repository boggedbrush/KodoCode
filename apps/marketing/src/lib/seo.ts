import {
  GITHUB_REPOSITORY_URL,
  LATEST_RELEASE_URL,
  LICENSE_URL,
  SITE_DISPLAY_NAME,
  SITE_NAME,
  SITE_ORIGIN,
  SITE_TAGLINE,
} from "./site";

export { SITE_DISPLAY_NAME, SITE_NAME, SITE_ORIGIN, SITE_TAGLINE };

export type JsonLd = Record<string, unknown>;

const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const SOFTWARE_ID = `${SITE_ORIGIN}/#software`;

export const absoluteUrl = (pathname: string): string => new URL(pathname, SITE_ORIGIN).href;

export const organizationJsonLd = (): JsonLd => ({
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: SITE_DISPLAY_NAME,
  url: SITE_ORIGIN,
  logo: absoluteUrl("/apple-touch-icon.png"),
  sameAs: [GITHUB_REPOSITORY_URL],
});

export const websiteJsonLd = (): JsonLd => ({
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  alternateName: SITE_DISPLAY_NAME,
  url: SITE_ORIGIN,
  publisher: { "@id": ORGANIZATION_ID },
});

export const softwareJsonLd = (): JsonLd => ({
  "@type": "SoftwareApplication",
  "@id": SOFTWARE_ID,
  name: SITE_NAME,
  alternateName: SITE_DISPLAY_NAME,
  description: `${SITE_NAME}: ${SITE_TAGLINE}. Desktop AI coding workflow with Ask, Design, Code, and Review modes, prompt enhancement, per-mode models, server-side loops, and Shō orchestration.`,
  url: SITE_ORIGIN,
  image: absoluteUrl("/og-image.png"),
  downloadUrl: LATEST_RELEASE_URL,
  softwareHelp: GITHUB_REPOSITORY_URL,
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "AI coding workflow desktop app",
  operatingSystem: "macOS, Windows, Linux",
  license: LICENSE_URL,
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@id": ORGANIZATION_ID },
  sameAs: [GITHUB_REPOSITORY_URL],
});

export const breadcrumbJsonLd = (items: ReadonlyArray<{ name: string; path: string }>): JsonLd => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const jsonLdGraph = (nodes: ReadonlyArray<JsonLd>): string =>
  // Escape `<` so page text inside the graph can never close the script tag.
  JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");

export const STATIC_PAGES = [
  { path: "/", priority: "1.0" },
  { path: "/download", priority: "0.9" },
] as const;
