import type { Metadata } from "next";

import { requireAdmin } from "@/lib/admin/auth";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Novo produto" };

export default async function NewProductPage() {
  await requireAdmin();
  return <ProductForm />;
}
