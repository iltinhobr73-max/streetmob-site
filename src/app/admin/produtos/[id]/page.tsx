import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductForm } from "@/components/admin/ProductForm";
import { getProduct } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Editar produto" };

async function EditProduct({ params }: { params: PageProps<"/admin/produtos/[id]">["params"] }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return <ProductForm product={product} />;
}

export default function EditProductPage({ params }: PageProps<"/admin/produtos/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-graphite" aria-hidden="true" />}>
      <EditProduct params={params} />
    </Suspense>
  );
}
