"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useMemo, useState } from "react";

import { ProductCard } from "@/components/product/ProductCard";
import { COLUMNS } from "@/components/product/ProductGrid";
import { applyFilters, CATEGORY_META, filtersFromParams, filtersToParams, SORT_OPTIONS } from "@/lib/catalog/filters";
import { CATEGORIES, type Category, type Product, type ProductFilters, type SortOrder } from "@/lib/catalog/types";
import { EASE_OUT_EXPO } from "@/lib/motion";

const TABS: { value: Category | undefined; label: string }[] = [
  { value: undefined, label: "Todos" },
  ...CATEGORIES.map((c) => ({ value: c, label: CATEGORY_META[c].plural })),
];

export function CatalogView({ products }: { products: Product[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const filtros = useMemo(() => filtersFromParams(params), [params]);
  const [busca, setBusca] = useState(filtros.busca);
  // Se a busca mudar pela URL (ex.: link do menu), o campo acompanha.
  const [buscaUrl, setBuscaUrl] = useState(filtros.busca);
  if (buscaUrl !== filtros.busca) {
    setBuscaUrl(filtros.busca);
    setBusca(filtros.busca);
  }

  // Atualiza a URL na hora, sem recarregar nem ir ao servidor (o Next sincroniza
  // useSearchParams com history.replaceState). Assim o link pode ser compartilhado.
  const replaceUrl = (qs: string) => window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);

  // Parte sempre da URL atual (e não dos filtros da última renderização), para
  // cliques rápidos em sequência não desfazerem uns aos outros.
  const currentFilters = () => filtersFromParams(new URLSearchParams(window.location.search));
  const update = (patch: ProductFilters) => replaceUrl(filtersToParams({ ...currentFilters(), ...patch }));

  // Busca com pequeno atraso enquanto digita.
  const commitBusca = useEffectEvent((texto: string) => {
    if (texto.trim() !== currentFilters().busca.trim()) update({ busca: texto });
  });
  useEffect(() => {
    const id = window.setTimeout(() => commitBusca(busca), 300);
    return () => window.clearTimeout(id);
  }, [busca]);

  const results = useMemo(() => applyFilters(products, filtros), [products, filtros]);

  const activeCount = (filtros.busca ? 1 : 0) + (filtros.somenteDisponiveis ? 1 : 0) + (filtros.ordem !== "destaques" ? 1 : 0) + (filtros.precoMin !== undefined ? 1 : 0) + (filtros.precoMax !== undefined ? 1 : 0);
  /** Limpa busca, ordem e disponibilidade (mantém a categoria, a menos que `tudo`). */
  const clear = (tudo = false) => {
    setBusca("");
    replaceUrl(filtersToParams(tudo ? {} : { categoria: currentFilters().categoria }));
  };

  const title = filtros.categoria ? CATEGORY_META[filtros.categoria].plural : "Todos os modelos";

  return (
    <>
      <h1 className="display text-[clamp(2.8rem,8vw,5.5rem)] text-chalk uppercase">{title}</h1>
      <p className="mt-3 max-w-[52ch] text-lg text-fog">
        {filtros.categoria
          ? CATEGORY_META[filtros.categoria].descricao
          : "Bicicletas, scooters e motinhas elétricas. Escolha o seu e chame a gente no WhatsApp."}
      </p>

      {/* Abas de categoria com indicador deslizante */}
      <div className="mt-10 -mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div role="tablist" aria-label="Categorias" className="inline-flex gap-1 rounded-full border border-steel bg-carbon p-1">
          {TABS.map((t) => {
            const active = filtros.categoria === t.value;
            return (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => update({ categoria: t.value })}
                className={`relative min-h-11 rounded-full px-5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active ? "text-ink" : "text-fog hover:text-chalk"
                }`}
              >
                {active && (
                  <m.span
                    layoutId="aba-categoria"
                    className="absolute inset-0 rounded-full bg-volt shadow-[0_0_18px_-2px_rgb(143_227_58/0.7)]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Busca, ordenação e disponibilidade */}
      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-center">
        <label className="relative block">
          <span className="sr-only">Buscar modelo</span>
          <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-fog" aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar pelo nome ou marca"
            className="h-12 w-full rounded-full border border-steel bg-carbon pr-4 pl-11 text-chalk placeholder:text-fog/80 focus:border-volt focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-3">
          <SlidersHorizontal size={18} className="text-fog" aria-hidden="true" />
          <span className="sr-only">Ordenar por</span>
          <select
            value={filtros.ordem}
            onChange={(e) => update({ ordem: e.target.value as SortOrder })}
            className="h-12 flex-1 cursor-pointer rounded-full border border-steel bg-carbon px-4 text-chalk focus:border-volt focus:outline-none md:flex-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-full border border-steel bg-carbon px-4 select-none">
          <input
            type="checkbox"
            checked={filtros.somenteDisponiveis}
            onChange={(e) => update({ somenteDisponiveis: e.target.checked })}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="relative h-6 w-11 rounded-full bg-steel transition-colors peer-checked:bg-volt peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-volt after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-chalk after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-ink"
          />
          <span className="text-sm text-chalk">Só disponíveis</span>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="flex min-w-36 flex-col gap-1 text-xs text-fog">
          Preço mínimo (R$)
          <input type="number" min="0" step="1" defaultValue={filtros.precoMin ?? ""} key={`min-${filtros.precoMin ?? ""}`}
            onBlur={(e) => update({ precoMin: e.target.value.trim() === "" ? undefined : Math.max(0, Number(e.target.value)) })}
            onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
            className="h-11 rounded-xl border border-steel bg-carbon px-3 text-sm text-chalk" placeholder="Sem mínimo" />
        </label>
        <label className="flex min-w-36 flex-col gap-1 text-xs text-fog">
          Preço máximo (R$)
          <input type="number" min="0" step="1" defaultValue={filtros.precoMax ?? ""} key={`max-${filtros.precoMax ?? ""}`}
            onBlur={(e) => update({ precoMax: e.target.value.trim() === "" ? undefined : Math.max(0, Number(e.target.value)) })}
            onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
            className="h-11 rounded-xl border border-steel bg-carbon px-3 text-sm text-chalk" placeholder="Sem máximo" />
        </label>
      </div>

      <div className="mt-6 flex min-h-11 items-center justify-between gap-4 text-sm text-fog" aria-live="polite">
        <p>
          {results.length} {results.length === 1 ? "modelo encontrado" : "modelos encontrados"}
        </p>
        {activeCount > 0 && (
          <button type="button" onClick={() => clear()} className="flex min-h-11 items-center gap-1.5 text-chalk hover:text-volt">
            <X size={16} aria-hidden="true" />
            Limpar filtros
          </button>
        )}
      </div>

      <h2 className="sr-only">Modelos encontrados</h2>
      {results.length ? (
        <m.ul layout layoutDependency={results} className={`mt-4 grid gap-5 ${COLUMNS[4]}`}>
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((p, i) => (
              <m.li
                key={p.id}
                layout
                layoutDependency={results}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              >
                <ProductCard product={p} eager={i === 0} />
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      ) : (
        <div className="mt-4 flex flex-col items-center rounded-[1.5rem] border border-dashed border-steel px-6 py-20 text-center">
          <Search size={36} className="text-volt" aria-hidden="true" />
          <h2 className="display mt-5 text-4xl text-chalk uppercase">Nenhum modelo encontrado</h2>
          <p className="mt-3 max-w-[42ch] text-fog">
            Tente outro nome ou veja todos os modelos. Se procura algo específico, chame a gente no WhatsApp que verificamos para você.
          </p>
          <button type="button" onClick={() => clear(true)} className="btn btn-volt mt-7">
            Ver todos os modelos
          </button>
        </div>
      )}
    </>
  );
}
