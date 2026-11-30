import { Suspense } from "react";

import { StoreSettingsProvider } from "@/components/layout/StoreSettingsProvider";
import { getStoreSettings } from "@/lib/storeSettings";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { JsonLd } from "@/components/seo/JsonLd";
import { localBusinessJsonLd } from "@/lib/seo";

/** Estrutura das páginas da loja: cabeçalho, conteúdo, rodapé e WhatsApp flutuante. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const settings = await getStoreSettings();
  return (
    <StoreSettingsProvider settings={settings}>
      <a
        href="#conteudo"
        className="sr-only z-[60] rounded-full bg-volt px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Pular para o conteúdo
      </a>
      {/* O cabeçalho lê o endereço da página (usePathname): em rotas dinâmicas isso exige Suspense. */}
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
      <WhatsAppFab />
      <JsonLd data={localBusinessJsonLd(settings)} />
    </StoreSettingsProvider>
  );
}
