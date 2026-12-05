import type { Metadata } from "next";
import { ProductDetail } from "@/components/ProductDetail";
import { DEMO_PRODUCTS, getDemoProduct } from "@/data/products";

export function generateStaticParams() {
  return DEMO_PRODUCTS.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const product = getDemoProduct(params.id);
  if (!product) return { title: "Product analysis" };
  return {
    title: `${product.name} by ${product.brand}`,
    description: `Nutrition facts, declared allergens and ingredients explained in Bangla for ${product.name}. Demo data.`,
  };
}

export default function ProductPage({ params }: { params: { id: string } }) {
  return <ProductDetail id={params.id} />;
}
