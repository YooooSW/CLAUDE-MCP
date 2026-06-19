import type { CatalogEntry } from "../types";

export const CATALOG: CatalogEntry[] = [
  { catalogId: "bed-single", name: "싱글 침대", category: "bed", width: 1000, depth: 2000, height: 500 },
  { catalogId: "bed-queen", name: "퀸 침대", category: "bed", width: 1500, depth: 2000, height: 500 },
  { catalogId: "sofa-3p", name: "3인 소파", category: "sofa", width: 2000, depth: 900, height: 800 },
  { catalogId: "desk", name: "책상", category: "desk", width: 1200, depth: 600, height: 750 },
  { catalogId: "chair", name: "의자", category: "chair", width: 450, depth: 450, height: 900 },
  { catalogId: "wardrobe", name: "옷장", category: "storage", width: 1200, depth: 600, height: 2000 },
  { catalogId: "table-4p", name: "식탁(4인)", category: "table", width: 1200, depth: 800, height: 750 },
  { catalogId: "bookshelf", name: "책장", category: "storage", width: 800, depth: 300, height: 1800 },
];

export function getCatalogEntry(id: string): CatalogEntry | undefined {
  return CATALOG.find((c) => c.catalogId === id);
}
