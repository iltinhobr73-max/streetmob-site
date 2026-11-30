import type { Metadata } from "next";
import { Suspense } from "react";

import { CatalogView } from "@/components/catalog/CatalogView";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Modelos",
  description:
    "Catálogo de bicicletas, scooters e motinhas elétricas da Streetmob em Pedro Leopoldo / MG. Filtre por categoria, compare preços e consulte pelo WhatsApp.",
  alternates: { canonical: "/modelos" },
};

function CatalogFallback() {
  return (
    <>
      <h1 className="display text-[clamp(2.8rem,8vw,5.5rem)] text-chalk uppercase">Todos os modelos</h1>
      <div className="mt-3 h-7 max-w-md animate-pulse rounded bg-graphite" />
      <div className="mt-10 h-12 max-w-md animate-pulse rounded-full bg-graphite" />
      <div className="mt-5 h-12 animate-pulse rounded-full bg-graphite" />
      <div className="mt-14">
        <ProductGridSkeleton />
      </div>
    </>
  );
}

/**
 * Renderizado no servidor a cada visita com os filtros da URL, para o HTML já
 * chegar com os produtos certos (mais rápido e melhor para o Google). A lista
 * de produtos em si vem do cache do catálogo.
 */
async function CatalogContent({ searchParams }: { searchParams: PageProps<"/modelos">["searchParams"] }) {
  await searchParams;
  const products = await getProducts();
  return <CatalogView products={products} />;
}

export default function ModelosPage({ searchParams }: PageProps<"/modelos">) {
  return (
    <section className="relative overflow-hidden pt-28 pb-24 sm:pt-32">
      <span aria-hidden="true" className="led top-24 -right-16 w-[45%] -rotate-[10deg] opacity-50" />
      <div className="container-x">
        {/* Os filtros dependem da URL (?categoria=...), por isso ficam dentro do Suspense. */}
        <Suspense fallback={<CatalogFallback />}>
          <CatalogContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
