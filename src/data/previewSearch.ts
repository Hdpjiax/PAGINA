import type { LocalizedText, CategorySlug } from "@/types";

export interface SearchPreviewItem {
  id: string;
  slug: string;
  name: LocalizedText;
  category: Exclude<CategorySlug, "all">;
  price: number;
  image: string;
}

export const PREVIEW_SEARCH_ITEMS: SearchPreviewItem[] = [
  {
    id: "prod-1",
    slug: "sofa-modular-valencia",
    name: { es: "Sofá Modular Valencia Lino", en: "Valencia Linen Modular Sofa" },
    category: "living",
    price: 1890,
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "prod-2",
    slug: "mesa-comedor-oslo-roble",
    name: { es: "Mesa de Comedor Oslo Roble", en: "Oslo Oak Dining Table" },
    category: "dining",
    price: 1450,
    image:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "prod-3",
    slug: "lampara-arco-travertino",
    name: { es: "Lámpara de Pie Arco Travertino", en: "Travertine Arc Floor Lamp" },
    category: "lighting",
    price: 420,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "prod-4",
    slug: "cama-kyoto-nogal",
    name: { es: "Cama Plataforma Kyoto Nogal", en: "Kyoto Walnut Platform Bed" },
    category: "bedroom",
    price: 1620,
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "prod-5",
    slug: "escritorio-atelier-roble",
    name: { es: "Escritorio Atelier Roble Macizo", en: "Atelier Solid Oak Desk" },
    category: "office",
    price: 980,
    image:
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=600&q=80",
  },
];
