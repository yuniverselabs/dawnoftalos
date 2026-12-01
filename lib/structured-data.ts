import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/config/site";

export const organizationId = `${SITE_URL}/#organization`;
export const websiteId = `${SITE_URL}/#website`;

export function globalStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": organizationId, name: SITE_NAME, url: absoluteUrl("/"), logo: { "@type": "ImageObject", url: absoluteUrl("/assets/images/legacy-home/logo-large.png") }, description: SITE_DESCRIPTION },
      { "@type": "WebSite", "@id": websiteId, name: SITE_NAME, url: absoluteUrl("/"), description: SITE_DESCRIPTION, inLanguage: "en-US", publisher: { "@id": organizationId } },
    ],
  };
}

export function breadcrumbs(items: Array<{ name: string; path: string }>) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path) })) };
}

export function collectionStructuredData(name: string, description: string, path: string, items: Array<{ title: string; slug: string }>, itemBasePath = path) {
  return { "@context": "https://schema.org", "@type": "CollectionPage", name, description, url: absoluteUrl(path), isPartOf: { "@id": websiteId }, mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.title, url: absoluteUrl(`${itemBasePath}/${item.slug}`) })) } };
}
