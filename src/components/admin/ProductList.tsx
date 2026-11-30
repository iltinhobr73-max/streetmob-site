"use client";

import { Copy, Pencil, Search, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { deleteProduct, duplicateProduct, quickUpdate } from "@/lib/admin/actions";
import type { AdminProduct } from "@/lib/admin/types";
import { CATEGORY_META, FALLBACK_IMAGE, isCategory } from "@/lib/catalog/filters";
import { formatPrice } from "@/lib/format";

import { inputClass } from "./Field";
import { SaleForm } from "./SaleForm";

const STATUS_OPTIONS = [
  { value: "disponivel", label: "Disponível" },
  { value: "sob_encomenda", label: "Sob encomenda" },
  { value: "vendido", label: "Vendido" },
] as const;

export function ProductList({ products }: { products: AdminProduct[] }) {
  const router = useRouter();
  const [busca, setBusca] = useState("");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  // Moto que acabou de ser marcada como vendida: oferece registrar a venda.
  const [saleFor, setSaleFor] = useState<AdminProduct | null>(null);

  const visible = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return termo ? products.filter((p) => `${p.nome} ${p.marca ?? ""}`.toLowerCase().includes(termo)) : products;
  }, [products, busca]);

  const run = (task: () => Promise<{ ok: boolean; error?: string }>, success: string, after?: () => void) =>
    startTransition(async () => {
      const result = await task();
      setMessage(result.ok ? { ok: true, text: success } : { ok: false, text: result.error ?? "Erro." });
      if (result.ok) {
        router.refresh();
        after?.();
      }
    });

  const saleOptions = products.map((x) => ({
    id: x.id,
    nome: x.nome,
    preco: x.preco_promocional !== null ? Number(x.preco_promocional) : x.preco !== null ? Number(x.preco) : null,
  }));

  if (!products.length) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-steel p-10 text-center">
        <p className="display text-3xl text-chalk uppercase">Nenhum produto ainda</p>
        <p className="mt-2 text-fog">Cadastre o primeiro modelo para ele aparecer no site.</p>
        <Link href="/admin/produtos/novo" className="btn btn-volt mt-6">
          Cadastrar produto
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <label className="relative block max-w-md">
        <span className="sr-only">Buscar produto</span>
        <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-fog" aria-hidden="true" />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar pelo nome ou marca"
          className={`${inputClass} pl-11`}
        />
      </label>

      <p aria-live="polite" className={`mt-4 min-h-6 text-sm ${message?.ok ? "text-volt-soft" : "text-signal-soft"}`}>
        {pending ? "Salvando…" : message?.text}
      </p>

      <ul className="mt-2 space-y-3">
        {visible.map((p) => {
          const cover = p.fotos?.[0] ?? FALLBACK_IMAGE;
          const price = formatPrice(Number(p.preco_promocional ?? p.preco) || undefined) ?? "Consulte";
          return (
            <li key={p.id} className="flex flex-col gap-4 rounded-2xl border border-steel bg-graphite p-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-carbon">
                  <Image src={cover} alt="" fill sizes="80px" className={`object-cover ${p.status === "vendido" ? "grayscale" : ""}`} />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-chalk">{p.nome}</p>
                  <p className="text-sm text-fog">
                    {isCategory(p.categoria) ? CATEGORY_META[p.categoria].nome : p.categoria}
                    {p.marca ? ` · ${p.marca}` : ""}
                  </p>
                  <p className="text-sm font-semibold text-volt-soft">{price}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={Boolean(p.destaque)}
                  onClick={() => run(() => quickUpdate(p.id, { destaque: !p.destaque }), p.destaque ? `${p.nome} saiu dos destaques.` : `${p.nome} agora é destaque na página inicial.`)}
                  className={`flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm ${
                    p.destaque ? "border-volt bg-volt/15 text-volt" : "border-steel text-fog hover:text-chalk"
                  }`}
                >
                  <Star size={16} fill={p.destaque ? "currentColor" : "none"} aria-hidden="true" />
                  Destaque
                </button>
                <label className="sr-only" htmlFor={`status-${p.id}`}>
                  Situação de {p.nome}
                </label>
                <select
                  id={`status-${p.id}`}
                  value={p.status ?? "disponivel"}
                  onChange={(e) => {
                    const status = e.target.value as (typeof STATUS_OPTIONS)[number]["value"];
                    run(
                      () => quickUpdate(p.id, { status }),
                      `Situação de ${p.nome} atualizada.`,
                      status === "vendido" ? () => setSaleFor(p) : undefined,
                    );
                  }}
                  className="h-11 rounded-full border border-steel bg-carbon px-3 text-sm text-chalk focus:border-volt focus:outline-none"
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="icon-btn"
                  disabled={pending}
                  title="Duplicar produto"
                  aria-label={`Duplicar ${p.nome}`}
                  onClick={() => run(() => duplicateProduct(p.id), `Cópia de ${p.nome} criada. Abra-a para editar.`)}
                >
                  <Copy size={17} />
                </button>
                <Link href={`/admin/produtos/${p.id}`} className="icon-btn" aria-label={`Editar ${p.nome}`}>
                  <Pencil size={17} />
                </Link>
                <button
                  type="button"
                  className="icon-btn hover:border-signal hover:text-signal"
                  aria-label={`Excluir ${p.nome}`}
                  onClick={() => {
                    if (window.confirm(`Excluir "${p.nome}" e as fotos dele? Isso não pode ser desfeito.`)) {
                      run(() => deleteProduct(p.id), `${p.nome} foi excluído.`);
                    }
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {!visible.length && <p className="mt-6 text-fog">Nenhum produto com esse nome.</p>}

      {saleFor && (
        <div role="dialog" aria-modal="true" aria-label="Registrar venda" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/80 p-4 backdrop-blur sm:items-center">
          <div className="max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-steel bg-graphite p-4 sm:p-6">
            <p className="mb-3 text-sm text-volt-soft">{saleFor.nome} marcada como vendida. Quer registrar a venda no controle de faturamento?</p>
            <SaleForm
              products={saleOptions}
              initial={{
                produto_id: saleFor.id,
                produto_nome: saleFor.nome,
                valor: saleOptions.find((o) => o.id === saleFor.id)?.preco ?? null,
              }}
              onDone={() => {
                setSaleFor(null);
                setMessage({ ok: true, text: `Venda de ${saleFor.nome} registrada.` });
              }}
              onCancel={() => setSaleFor(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
