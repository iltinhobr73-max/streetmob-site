import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { SalesDashboard } from "@/components/admin/SalesDashboard";
import { listProducts, listSales } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Vendas" };

/** Mês atual no fuso da loja: { year, month }. */
function currentMonth() {
  const [y, m] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).split("-");
  return { year: Number(y), month: Number(m) };
}

async function Sales({ searchParams }: { searchParams: PageProps<"/admin/vendas">["searchParams"] }) {
  await connection();
  const now = currentMonth();
  const raw = (await searchParams).mes;
  const match = typeof raw === "string" ? /^(\d{4})-(\d{2})$/.exec(raw) : null;
  let year = match ? Number(match[1]) : now.year;
  let month = match ? Number(match[2]) : now.month;
  // Mês inválido ou no futuro: volta para o mês atual.
  if (month < 1 || month > 12 || year * 12 + month > now.year * 12 + now.month) {
    year = now.year;
    month = now.month;
  }

  const [{ sales, missingTable }, products] = await Promise.all([listSales(year, month), listProducts()]);

  if (missingTable) {
    return (
      <div className="mt-6 rounded-2xl border border-signal/40 bg-signal/10 p-6 text-chalk">
        <p className="font-semibold">Falta um passo no banco de dados</p>
        <p className="mt-2 text-fog">
          Para usar o controle de vendas, rode o arquivo <code>supabase/vendas.sql</code> no SQL Editor do Supabase.
        </p>
      </div>
    );
  }

  return (
    <SalesDashboard
      sales={sales}
      year={year}
      month={month}
      isCurrentMonth={year === now.year && month === now.month}
      products={products.map((p) => ({
        id: p.id,
        nome: p.nome,
        preco: p.preco_promocional !== null ? Number(p.preco_promocional) : p.preco !== null ? Number(p.preco) : null,
      }))}
    />
  );
}

export default function AdminSalesPage({ searchParams }: PageProps<"/admin/vendas">) {
  return (
    <>
      <h1 className="display text-5xl text-chalk uppercase">Vendas</h1>
      <p className="mt-1 text-fog">Quanto a loja faturou em cada mês. Só quem entra no painel vê esta página.</p>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-2xl bg-graphite" aria-hidden="true" />}>
        <Sales searchParams={searchParams} />
      </Suspense>
    </>
  );
}
