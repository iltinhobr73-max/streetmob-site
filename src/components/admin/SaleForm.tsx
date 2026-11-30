"use client";

import { useState, useTransition } from "react";

import { saveSale } from "@/lib/admin/actions";
import { PAYMENT_METHODS, type PaymentMethod, type SaleInput, type SaleRow } from "@/lib/admin/types";

import { Field, inputClass } from "./Field";

/** Data de hoje no fuso da loja, no formato "AAAA-MM-DD". */
export function todayInStore(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

function toText(v: number | null): string {
  return v === null ? "" : v.toFixed(2).replace(".", ",");
}

function parseMoney(text: string): number | null {
  const raw = text.replace(/[^\d.,]/g, "");
  if (!raw) return null;
  const normalized = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

export interface SaleProductOption {
  id: string;
  nome: string;
  preco: number | null;
}

/**
 * Registrar ou corrigir uma venda. Usado na página de Vendas e ao marcar uma
 * moto como "Vendido" na lista de produtos (aí já vem com a moto e o preço).
 */
export function SaleForm({
  sale,
  initial,
  products,
  onDone,
  onCancel,
  title = "Registrar venda",
}: {
  sale?: SaleRow;
  initial?: Partial<SaleInput>;
  products: SaleProductOption[];
  onDone: () => void;
  onCancel: () => void;
  title?: string;
}) {
  const start: SaleInput = {
    produto_id: sale?.produto_id ?? initial?.produto_id ?? null,
    produto_nome: sale?.produto_nome ?? initial?.produto_nome ?? "",
    valor: sale ? Number(sale.valor) : (initial?.valor ?? null),
    data: sale?.data ?? initial?.data ?? todayInStore(),
    forma_pagamento: sale?.forma_pagamento ?? initial?.forma_pagamento ?? "pix",
    observacao: sale?.observacao ?? initial?.observacao ?? null,
  };
  const [form, setForm] = useState<SaleInput>(start);
  const [valorText, setValorText] = useState(toText(start.valor));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const set = <K extends keyof SaleInput>(key: K, value: SaleInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const pickProduct = (id: string) => {
    if (!id) {
      setForm((f) => ({ ...f, produto_id: null }));
      return;
    }
    const p = products.find((x) => x.id === id);
    if (!p) return;
    setForm((f) => ({ ...f, produto_id: p.id, produto_nome: p.nome, valor: f.valor ?? p.preco }));
    if (form.valor === null && p.preco !== null) setValorText(toText(p.preco));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await saveSale(sale?.id ?? null, { ...form, valor: parseMoney(valorText) });
      if (!result.ok) setError(result.error);
      else onDone();
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h2 className="display text-3xl text-chalk uppercase">{title}</h2>
      {error && (
        <p role="alert" className="rounded-xl border border-signal/40 bg-signal/10 p-3 text-sm text-signal-soft">
          {error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Moto do catálogo" hint="Ou deixe em branco e escreva abaixo (ex.: acessório).">
          <select value={form.produto_id ?? ""} onChange={(e) => pickProduct(e.target.value)} className={inputClass}>
            <option value="">Outro item</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </Field>
        <Field label="O que foi vendido *">
          <input value={form.produto_nome} onChange={(e) => set("produto_nome", e.target.value)} placeholder="Ex.: Neon GTS 2000" className={inputClass} />
        </Field>
        <Field label="Valor recebido (R$) *">
          <input inputMode="decimal" value={valorText} onChange={(e) => setValorText(e.target.value.replace(/[^\d.,]/g, ""))} placeholder="13.990,00" className={inputClass} />
        </Field>
        <Field label="Data da venda *">
          <input type="date" value={form.data} max={todayInStore()} onChange={(e) => set("data", e.target.value)} className={`${inputClass} [color-scheme:dark]`} />
        </Field>
        <Field label="Forma de pagamento">
          <select value={form.forma_pagamento} onChange={(e) => set("forma_pagamento", e.target.value as PaymentMethod)} className={inputClass}>
            {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Observação">
          <input value={form.observacao ?? ""} onChange={(e) => set("observacao", e.target.value)} placeholder="Opcional" className={inputClass} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className="btn btn-volt disabled:opacity-60">
          {pending ? "Salvando…" : sale ? "Salvar correção" : "Registrar venda"}
        </button>
        <button type="button" onClick={onCancel} disabled={pending} className="btn btn-ghost">
          {sale ? "Cancelar" : "Agora não"}
        </button>
      </div>
    </form>
  );
}
