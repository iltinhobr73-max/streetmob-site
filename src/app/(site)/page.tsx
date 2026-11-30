import Link from "next/link";

import { BannerCarousel } from "@/components/home/BannerCarousel";
import { CategoryCards } from "@/components/home/CategoryCards";
import { Hero } from "@/components/home/Hero";
import { InstagramCta } from "@/components/home/InstagramCta";
import { VisitStore } from "@/components/home/VisitStore";
import { WhyUs } from "@/components/home/WhyUs";
import { ProductGrid } from "@/components/product/ProductGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getStoreSettings } from "@/lib/storeSettings";
import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { store } from "@/config/store";
import { getBanners, getCategories, getFeatured, type Banner } from "@/lib/catalog";
import { productPath } from "@/lib/format";

export default async function HomePage() {
  const [categories, banners, featured, settings] = await Promise.all([getCategories(), getBanners(), getFeatured(), getStoreSettings()]);
  // Nunca usar fotos de demonstração na hero. Com Supabase ativo, a primeira foto real cadastrada pode aparecer.
  const heroProduct = process.env.CATALOG_SOURCE === "supabase"
    ? featured.find((p) => /(?:\\b|^)gt[-\\s]?s(?:\\b|$)/i.test(p.nome) && p.fotos.length > 0 && p.status !== "vendido")
    : undefined;

  // Sem banners cadastrados, o carrossel mostra os produtos em destaque.
  const slides: Banner[] = banners.length
    ? banners
    : featured
        .filter((p) => p.fotos[0])
        .map((p, i) => ({
          id: `destaque-${p.id}`,
          imagemUrl: p.fotos[0],
          titulo: p.nome,
          subtitulo: p.descricao,
          link: productPath(p.slug),
          ordem: i,
        }));

  return (
    <>
      <Hero settings={settings} photo={heroProduct?.fotos[0]} model={heroProduct?.nome} />
      <CategoryCards categories={categories} />
      {featured.length > 0 && (
        <section id="destaques" aria-labelledby="destaques-titulo" className="scroll-mt-20 bg-ink py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading
              id="destaques-titulo"
              title={store.slogans.nextLevel}
              action={
                <Link href="/modelos" className="btn btn-ghost self-start md:self-auto">
                  Ver todos os modelos
                </Link>
              }
            />
            <ProductGrid
              products={featured}
              columns={featured.length === 2 ? 2 : featured.length % 3 === 0 ? 3 : 4}
              className={`mt-12 ${featured.length === 1 ? "max-w-xl" : ""}`}
            />
          </div>
        </section>
      )}

      <BannerCarousel banners={slides} />
      <WhyUs />
      <VisitStore settings={settings} />
      <Faq />
      <FinalCta settings={settings} />
      <InstagramCta settings={settings} />
    </>
  );
}
