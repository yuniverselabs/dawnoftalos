import { collectionNames, type Collection } from "@/config/site";
import { getCollection } from "@/lib/content";
import { PAGE_SIZE } from "@/lib/constants";

export { PAGE_SIZE };

export function pageCount(type: Collection) {
  return Math.max(1, Math.ceil(getCollection(type).length / PAGE_SIZE));
}

export function collectionPagePath(type: Collection, page: number) {
  return page === 1 ? `/${type}` : `/${type}/page/${page}`;
}

export function paginatedCollectionParams() {
  return collectionNames.flatMap((section) =>
    Array.from({ length: Math.max(0, pageCount(section) - 1) }, (_, index) => ({
      section,
      pageNumber: String(index + 2),
    })),
  );
}
