import type { Category } from "@/types";

export const INITIAL_CATEGORIES: Category[] = [
  { id: "cat-all", slug: "all", name: { es: "Todo", en: "All" }, visible: true, order: 0 },
  { id: "cat-living", slug: "living", name: { es: "Sala", en: "Living Room" }, visible: true, order: 1 },
  { id: "cat-dining", slug: "dining", name: { es: "Comedor", en: "Dining" }, visible: true, order: 2 },
  { id: "cat-bedroom", slug: "bedroom", name: { es: "Recámara", en: "Bedroom" }, visible: true, order: 3 },
  { id: "cat-office", slug: "office", name: { es: "Oficina", en: "Home Office" }, visible: true, order: 4 },
  { id: "cat-outdoor", slug: "outdoor", name: { es: "Exterior", en: "Outdoor" }, visible: true, order: 5 },
  { id: "cat-lighting", slug: "lighting", name: { es: "Iluminación", en: "Lighting" }, visible: true, order: 6 },
  { id: "cat-decor", slug: "decor", name: { es: "Decoración", en: "Decor" }, visible: true, order: 7 },
];
