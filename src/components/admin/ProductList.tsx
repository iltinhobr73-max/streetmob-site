"use client";

import { Pencil, Search, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { deleteProduct, quickUpdate } from "@/lib/admin/actions";
import type { AdminProduct } from "@/lib/admin/types";
import { CATEGORY_META, FALLBACK_IMAGE, isCategory } from "@/lib/catalog/filters";
import { formatPrice } from "@/lib/format";

import { inputClass } from "./Field";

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

  const visible = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return termo ? products.filter((p) => `${p.nome} ${p.marca ?? ""}`.toLowerCase().includes(termo)) : products;
  }, [products, busca]);

  const run = (task: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    startTransition(async () => {
      const result = await task();
      setMessage(result.ok ? { ok: true, text: success } : { ok: false, text: result.error ?? "Erro." });
      if (result.ok) router.refresh();
    });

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
                  onChange={(e) =>
                    run(
                      () => quickUpdate(p.id, { status: e.target.value as (typeof STATUS_OPTIONS)[number]["value"] }),
                      `Situação de ${p.nome} atualizada.`,
                    )
                  }
                  className="h-11 rounded-full border border-steel bg-carbon px-3 text-sm text-chalk focus:border-volt focus:outline-none"
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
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
    </div>
  );
}
