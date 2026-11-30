import { Clock, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { WhatsAppIcon } from "@/components/icons";
import { FavoriteButton } from "@/components/product/FavoriteButton";
import { Gallery } from "@/components/product/Gallery";
import { PriceTag } from "@/components/product/PriceTag";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ShareButton } from "@/components/product/ShareButton";
import { SpecList } from "@/components/product/specs";
import { JsonLd } from "@/components/seo/JsonLd";
import { OpenStatus } from "@/components/store/OpenStatus";
import { store } from "@/config/store";
import { getStoreSettings } from "@/lib/storeSettings";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { applyFilters, CATEGORY_META, FALLBACK_IMAGE } from "@/lib/catalog/filters";
import { categoryPath, priceLabel, productPath, productUrl, productWhatsappLink } from "@/lib/format";
import { productJsonLd } from "@/lib/seo";

export async function generateStaticParams() {
  const products = await getProducts();
  // Com Cache Components a lista não pode ser vazia (ex.: banco recém-criado,
  // sem produtos). O item de reserva não existe no banco e cai no "não encontrado".
  if (!products.length) return [{ slug: "__sem-produtos__" }];
  return products.map((p) => ({ slug: p.slug }));
}

/** Corta no último espaço antes do limite, sem quebrar palavras. */
function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s.,;:]+$/, "")}…`;
}

export async function generateMetadata({ params }: PageProps<"/modelos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Modelo não encontrado", robots: { index: false } };

  const categoria = CATEGORY_META[p.categoria].nome.toLowerCase();
  const title = `${p.nome}, ${categoria} elétrica`;
  const description = truncate(
    `${p.nome}: ${priceLabel(p)}. ${p.descricao ?? `${CATEGORY_META[p.categoria].nome} elétrica na Streetmob em ${store.cityLabel}.`}`,
    160,
  );
  const image = p.fotos[0] ?? FALLBACK_IMAGE;

  return {
    title,
    description,
    alternates: { canonical: productPath(p.slug) },
    openGraph: { type: "website", title, description, url: productUrl(p.slug), images: [{ url: image, alt: p.nome }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

const STATUS_LABEL = {
  disponivel: { text: "Disponível", className: "border-volt/40 bg-volt/10 text-volt-soft" },
  sob_encomenda: { text: "Sob encomenda", className: "border-chalk/30 bg-chalk/10 text-chalk" },
  vendido: { text: "Vendido", className: "border-signal/40 bg-signal/10 text-signal-soft" },
} as const;

async function ProductDetails({ params }: { params: PageProps<"/modelos/[slug]">["params"] }) {
  const { slug } = await params;
  const [product, all, settings] = await Promise.all([getProductBySlug(slug), getProducts(), getStoreSettings()]);
  if (!product) notFound();

  const meta = CATEGORY_META[product.categoria];
  const sold = product.status === "vendido";
  const status = STATUS_LABEL[product.status];
  const related = applyFilters(all, { categoria: product.categoria, somenteDisponiveis: true })
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <JsonLd data={productJsonLd(product)} />
      <nav aria-label="Você está em" className="text-sm text-fog">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/modelos" className="hover:text-chalk">
              Modelos
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={categoryPath(product.categoria)} className="hover:text-chalk">
              {meta.plural}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-chalk">
            {product.nome}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <Gallery key={product.id} fotos={product.fotos} nome={product.nome} grayscale={sold} />

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-volt px-3 py-1 text-sm font-bold text-ink">{meta.nome}</span>
            <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${status.className}`}>{status.text}</span>
          </div>
          <div className="mt-5 flex items-start justify-between gap-4">
            <div>
              {product.marca && <p className="text-fog">{product.marca}</p>}
              <h1 className="display text-[clamp(2.8rem,7vw,4.75rem)] text-chalk uppercase">{product.nome}</h1>
            </div>
            <FavoriteButton id={product.id} nome={product.nome} className="mt-1 shrink-0 border border-steel" />
          </div>

          <div className="mt-6">
            <PriceTag product={product} size="lg" />
          </div>

          {product.cores && product.cores.length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm text-fog">Cores disponíveis</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {product.cores.map((c) => (
                  <li key={c} className="rounded-full border border-steel px-3 py-1.5 text-sm text-chalk">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3">
            {sold ? (
              <>
                <p className="rounded-2xl border border-signal/40 bg-signal/10 p-4 text-chalk">
                  Este modelo já foi vendido. Chame a gente no WhatsApp para saber quando chega outro igual ou ver opções parecidas.
                </p>
                <a href={productWhatsappLink(product, settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost min-h-14">
                  <WhatsAppIcon size={20} />
                  Perguntar por modelos parecidos
                </a>
              </>
            ) : (
              <a href={productWhatsappLink(product)} target="_blank" rel="noopener noreferrer" className="btn btn-volt min-h-14 text-base">
                <WhatsAppIcon size={22} />
                Consultar no WhatsApp
              </a>
            )}
            <ShareButton title={`${product.nome} | Streetmob`} url={productUrl(product.slug)} />
          </div>

          <div className="mt-8 space-y-3 rounded-2xl border border-steel bg-carbon p-5 text-sm">
            <OpenStatus />
            <p className="flex items-center gap-2 text-fog">
              <MapPin size={16} className="text-volt" aria-hidden="true" />
              Pronto para ver e testar na loja em {settings.address}
            </p>
            <p className="flex items-center gap-2 text-fog">
              <Clock size={16} className="text-volt" aria-hidden="true" />
              Respondemos pelo WhatsApp em horário comercial
            </p>
          </div>
        </div>
      </div>

      {(product.descricao || product.specs) && (
        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
          {product.descricao && (
            <section aria-labelledby="sobre-titulo">
              <h2 id="sobre-titulo" className="display text-4xl text-chalk uppercase">
                Sobre o modelo
              </h2>
              <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-fog">{product.descricao}</p>
            </section>
          )}
          {product.specs && (
            <section aria-labelledby="ficha-titulo">
              <h2 id="ficha-titulo" className="display text-4xl text-chalk uppercase">
                Ficha técnica
              </h2>
              <div className="mt-5">
                <SpecList specs={product.specs} />
              </div>
            </section>
          )}
        </div>
      )}

      {related.length > 0 && (
        <section aria-labelledby="relacionados-titulo" className="mt-24">
          <h2 id="relacionados-titulo" className="display text-[clamp(2.2rem,5vw,3.5rem)] text-chalk uppercase">
            Você também pode gostar
          </h2>
          <ProductGrid products={related} columns={related.length === 4 ? 4 : 3} className="mt-8" />
        </section>
      )}
    </>
  );
}

function ProductSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="h-5 w-64 animate-pulse rounded bg-graphite" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div className="aspect-[4/3] animate-pulse rounded-[1.5rem] bg-graphite" />
        <div className="space-y-5">
          <div className="h-8 w-40 animate-pulse rounded-full bg-graphite" />
          <div className="h-16 w-3/4 animate-pulse rounded bg-graphite" />
          <div className="h-12 w-1/2 animate-pulse rounded bg-graphite" />
          <div className="h-14 animate-pulse rounded-full bg-graphite" />
        </div>
      </div>
    </div>
  );
}

export default function ProdutoPage({ params }: PageProps<"/modelos/[slug]">) {
  return (
    <div className="container-x pt-24 pb-24 sm:pt-28">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}
