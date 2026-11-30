import Image from "next/image";
import Link from "next/link";

import { Reveal, RevealItem } from "@/components/ui/Reveal";
import type { CategoryInfo } from "@/lib/catalog";
import { categoryPath } from "@/lib/format";

export function CategoryCards({ categories }: { categories: CategoryInfo[] }) {
  return (
    <section id="explorar" aria-labelledby="categorias-titulo" className="relative scroll-mt-20 bg-ink pt-20 pb-10 sm:pt-28">
      <div className="container-x">
        <h2 id="categorias-titulo" className="sr-only">
          Categorias
        </h2>
        <Reveal stagger as="ul" className="grid gap-4 md:grid-cols-3">
          {categories.map((c) => (
            <RevealItem as="li" key={c.slug}>
              <Link
                href={categoryPath(c.slug)}
                className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-steel bg-graphite transition-[border-color,box-shadow] duration-500 hover:border-volt/70 hover:shadow-[0_0_50px_-12px_rgb(143_227_58/0.55)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={c.imagem}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 400px, (min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.07]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="display text-[clamp(2.4rem,5vw,3.25rem)] text-chalk uppercase transition-colors group-hover:text-volt">
                    {c.plural}
                  </p>
                  <p className="mt-2 max-w-[34ch] text-fog">{c.descricao}</p>
                  <p className="mt-auto pt-4 text-sm font-semibold text-volt">
                    Ver {c.total} {c.total === 1 ? "modelo" : "modelos"}
                  </p>
                </div>
              </Link>
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
