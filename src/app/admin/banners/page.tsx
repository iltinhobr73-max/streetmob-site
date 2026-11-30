import type { Metadata } from "next";
import { Suspense } from "react";

import { BannerManager } from "@/components/admin/BannerManager";
import { listBanners } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Banners" };

async function Banners() {
  const banners = await listBanners();
  return <BannerManager banners={banners} />;
}

export default function AdminBannersPage() {
  return (
    <>
      <h1 className="display text-5xl text-chalk uppercase">Banners</h1>
      <p className="mt-1 max-w-[60ch] text-fog">
        O carrossel da página inicial. Sem nenhum banner ativo, o site mostra os produtos em destaque no lugar.
      </p>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-graphite" aria-hidden="true" />}>
        <Banners />
      </Suspense>
    </>
  );
}
