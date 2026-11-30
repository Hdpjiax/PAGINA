import type { MetadataRoute } from "next";
import { INITIAL_PRODUCTS } from "@/data/products";
import { INITIAL_CATEGORIES } from "@/data/categories";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://atelierhome.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/lookbook`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/reviews`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/shipping`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/track`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = INITIAL_CATEGORIES.filter(
    (c) => c.visible
  ).map((c) => ({
    url: `${BASE_URL}/collections/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = INITIAL_PRODUCTS.filter(
    (p) => p.active
  ).map((p) => ({
    url: `${BASE_URL}/product/${p.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
