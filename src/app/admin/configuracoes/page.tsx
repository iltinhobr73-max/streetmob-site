import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { StoreSettingsForm } from "@/components/admin/StoreSettingsForm";
import { getStoreSettings } from "@/lib/storeSettings";

export const metadata: Metadata = { title: "Configurações da loja" };

export default async function ConfiguracoesPage() {
  await requireAdmin();
  const settings = await getStoreSettings();
  return (
    <>
      <h1 className="display text-4xl text-chalk uppercase sm:text-5xl">Configurações da loja</h1>
      <p className="mt-3 max-w-2xl text-fog">Altere os contatos, os textos e os horários sem precisar editar código. Os dados são gravados no Supabase.</p>
      <StoreSettingsForm initial={settings} />
    </>
  );
}
