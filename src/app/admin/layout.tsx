import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { AdminNav } from "@/components/admin/AdminNav";
import { supabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s | Painel Streetmob" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-svh flex-col bg-ink">
      <header className="sticky top-0 z-40 border-b border-steel/70 bg-carbon/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:h-16 sm:flex-nowrap sm:py-0">
          <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
            <Image src="/img/logo.png" alt="" width={36} height={36} className="size-9 rounded-full" />
            <span className="display text-xl">
              PAINEL <span className="text-volt">STREETMOB</span>
            </span>
          </Link>
          <Suspense fallback={null}>
            <AdminNav />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {supabaseEnv() ? (
          <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-graphite" aria-label="Carregando painel administrativo" />}>
            {children}
          </Suspense>
        ) : (
          <div className="mx-auto max-w-lg rounded-2xl border border-signal/40 bg-signal/10 p-6 text-chalk">
            <h1 className="display text-3xl">Painel ainda não conectado</h1>
            <p className="mt-3 text-fog">
              Configure as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (veja
              COMO-CONECTAR-O-BANCO.md) e publique de novo.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
