import type { Metadata } from "next";
import { INITIAL_PRODUCTS } from "@/data/products";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = INITIAL_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return {
      title: "Atelier Home",
    };
  }

  return {
    title: `${product.name.es} | ${product.name.en}`,
    description: product.description.es,
    openGraph: {
      title: product.name.es,
      description: product.description.es,
      images: product.images[0] ? [{ url: product.images[0] }] : [],
      type: "website",
    },
  };
}

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
