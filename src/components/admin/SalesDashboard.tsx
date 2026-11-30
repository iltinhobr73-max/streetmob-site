"use client";

import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { deleteSale } from "@/lib/admin/actions";
import { PAYMENT_METHODS, type SaleRow } from "@/lib/admin/types";
import { formatPrice } from "@/lib/format";

import { SaleForm, type SaleProductOption } from "./SaleForm";

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MONTHS_FULL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const brl = (v: number) => formatPrice(v) ?? "R$ 0,00";
const key = (y: number, m: number) => `${y}-${String(m).padStart(2, "0")}`;

/** Os 12 meses que terminam no mês escolhido (mais antigo primeiro). */
function last12(year: number, month: number) {
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 12 + i, 1));
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 };
  });
}

export function SalesDashboard({
  sales,
  year,
  month,
  isCurrentMonth,
  products,
}: {
  sales: SaleRow[];
  year: number;
  month: number;
  isCurrentMonth: boolean;
  products: SaleProductOption[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<SaleRow | "new" | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const months = useMemo(() => {
    const totals = new Map<string, { total: number; count: number }>();
    for (const s of sales) {
      const k = s.data.slice(0, 7);
      const t = totals.get(k) ?? { total: 0, count: 0 };
      t.total += Number(s.valor);
      t.count += 1;
      totals.set(k, t);
    }
    return last12(year, month).map(({ y, m }) => ({ y, m, k: key(y, m), ...(totals.get(key(y, m)) ?? { total: 0, count: 0 }) }));
  }, [sales, year, month]);

  const selectedKey = key(year, month);
  const current = months[months.length - 1];
  const monthSales = sales.filter((s) => s.data.startsWith(selectedKey));
  const average = current.count ? current.total / current.count : 0;
  const max = Math.max(...months.map((x) => x.total), 1);

  const prev = new Date(Date.UTC(year, month - 2, 1));
  const next = new Date(Date.UTC(year, month, 1));
  const prevHref = `/admin/vendas?mes=${key(prev.getUTCFullYear(), prev.getUTCMonth() + 1)}`;
  const nextHref = `/admin/vendas?mes=${key(next.getUTCFullYear(), next.getUTCMonth() + 1)}`;

  const done = () => {
    setEditing(null);
    router.refresh();
  };

  const remove = (s: SaleRow) => {
    if (!window.confirm(`Excluir a venda "${s.produto_nome}" de ${brl(Number(s.valor))}?`)) return;
    startTransition(async () => {
      const result = await deleteSale(s.id);
      if (!result.ok) setError(result.error);
      else router.refresh();
    });
  };

  const shown = hover ? months.find((x) => x.k === hover) : null;

  return (
    <div className="mt-6 space-y-8">
      {/* Mês escolhido */}
      <div className="flex items-center gap-2">
        <Link href={prevHref} className="icon-btn" aria-label="Mês anterior">
          <ChevronLeft size={18} />
        </Link>
        <p className="min-w-44 text-center text-lg font-semibold text-chalk capitalize">
          {MONTHS_FULL[month - 1]} de {year}
        </p>
        {isCurrentMonth ? (
          <span className="icon-btn opacity-30" aria-hidden="true">
            <ChevronRight size={18} />
          </span>
        ) : (
          <Link href={nextHref} className="icon-btn" aria-label="Próximo mês">
            <ChevronRight size={18} />
          </Link>
        )}
      </div>

      {/* Números do mês */}
      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Faturamento no mês", value: brl(current.total) },
          { label: "Vendas no mês", value: String(current.count) },
          { label: "Valor médio por venda", value: current.count ? brl(average) : "—" },
        ].map((t) => (
          <div key={t.label} className="rounded-2xl border border-steel bg-graphite p-5">
            <dt className="text-sm text-fog">{t.label}</dt>
            <dd className="mt-1 font-display text-4xl font-extrabold text-chalk italic">{t.value}</dd>
          </div>
        ))}
      </dl>

      {/* Faturamento dos últimos 12 meses */}
      <section aria-labelledby="grafico-titulo" className="rounded-2xl border border-steel bg-graphite p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="grafico-titulo" className="font-semibold text-chalk">
            Faturamento dos últimos 12 meses
          </h2>
          <p className="min-h-5 text-sm text-fog" aria-live="polite">
            {shown ? `${MONTHS_FULL[shown.m - 1]}/${shown.y}: ${brl(shown.total)} em ${shown.count} ${shown.count === 1 ? "venda" : "vendas"}` : "Toque numa barra para ver o valor"}
          </p>
        </div>
        <div className="mt-6 flex h-48 items-end gap-0.5 border-b border-steel" aria-hidden="true">
          {months.map((x) => {
            const h = x.total ? Math.max(2, (x.total / max) * 100) : 0;
            const selected = x.k === selectedKey;
            return (
              <button
                key={x.k}
                type="button"
                tabIndex={-1}
                onMouseEnter={() => setHover(x.k)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setHover(x.k)}
                className="group flex h-full flex-1 items-end justify-center"
              >
                <span
                  className={`block w-full max-w-10 rounded-t-[4px] transition-opacity ${selected ? "bg-volt" : "bg-chart"} ${
                    hover && hover !== x.k ? "opacity-50" : ""
                  }`}
                  style={{ height: `${h}%` }}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-0.5 text-center text-[11px] text-fog" aria-hidden="true">
          {months.map((x) => (
            <span key={x.k} className={`flex-1 ${x.k === selectedKey ? "font-bold text-chalk" : ""}`}>
              {MONTHS[x.m - 1]}
            </span>
          ))}
        </div>
        {/* Mesmos dados em tabela, para leitores de tela */}
        <table className="sr-only">
          <caption>Faturamento por mês</caption>
          <thead>
            <tr>
              <th>Mês</th>
              <th>Faturamento</th>
              <th>Vendas</th>
            </tr>
          </thead>
          <tbody>
            {months.map((x) => (
              <tr key={x.k}>
                <td>
                  {MONTHS_FULL[x.m - 1]} de {x.y}
                </td>
                <td>{brl(x.total)}</td>
                <td>{x.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Registrar / corrigir */}
      {editing ? (
        <div className="rounded-2xl border border-steel bg-graphite p-4 sm:p-6">
          <SaleForm
            key={editing === "new" ? "new" : editing.id}
            sale={editing === "new" ? undefined : editing}
            title={editing === "new" ? "Registrar venda" : "Corrigir venda"}
            products={products}
            onDone={done}
            onCancel={() => setEditing(null)}
          />
        </div>
      ) : (
        <button type="button" onClick={() => setEditing("new")} className="btn btn-volt">
          <Plus size={18} aria-hidden="true" />
          Registrar venda
        </button>
      )}

      {error && (
        <p role="alert" className="rounded-xl border border-signal/40 bg-signal/10 p-3 text-sm text-signal-soft">
          {error}
        </p>
      )}

      {/* Vendas do mês */}
      <section aria-labelledby="lista-titulo">
        <h2 id="lista-titulo" className="font-semibold text-chalk">
          Vendas de {MONTHS_FULL[month - 1]}
        </h2>
        {monthSales.length ? (
          <ul className="mt-3 space-y-2">
            {monthSales.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-2xl border border-steel bg-graphite p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-chalk">{s.produto_nome}</p>
                  <p className="text-sm text-fog">
                    {s.data.split("-").reverse().join("/")} · {PAYMENT_METHODS[s.forma_pagamento] ?? s.forma_pagamento}
                    {s.observacao ? ` · ${s.observacao}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <p className="mr-2 font-semibold text-volt-soft">{brl(Number(s.valor))}</p>
                  <button type="button" onClick={() => setEditing(s)} className="icon-btn" aria-label={`Corrigir venda ${s.produto_nome}`}>
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => remove(s)}
                    className="icon-btn hover:border-signal hover:text-signal"
                    aria-label={`Excluir venda ${s.produto_nome}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-2xl border border-dashed border-steel p-6 text-center text-fog">
            Nenhuma venda registrada neste mês.
          </p>
        )}
      </section>
    </div>
  );
}
