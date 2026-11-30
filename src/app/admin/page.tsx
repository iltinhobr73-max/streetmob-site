import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { requireAdmin } from "@/lib/admin/auth";
import { ProductList } from "@/components/admin/ProductList";
import { listProducts } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Produtos" };

async function Products() {
  const products = await listProducts();
  return <ProductList products={products} />;
}

export default async function AdminProductsPage() {
  await requireAdmin();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-5xl text-chalk uppercase">Produtos</h1>
          <p className="mt-1 text-fog">O que você salvar aqui aparece no site na hora.</p>
        </div>
        <Link href="/admin/produtos/novo" className="btn btn-volt">
          <Plus size={18} aria-hidden="true" />
          Novo produto
        </Link>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <Products />
      </Suspense>
    </>
  );
}

function ListSkeleton() {
  return (
    <ul className="mt-8 space-y-3" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <li key={i} className="h-24 animate-pulse rounded-2xl bg-graphite" />
      ))}
    </ul>
  );
}
