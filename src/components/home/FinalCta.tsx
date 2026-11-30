import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";
import { whatsappLink } from "@/lib/format";

export function FinalCta({ settings }: { settings: StoreSettings }) {
  return (
    <section className="bg-ink py-20 sm:py-28" aria-labelledby="cta-title">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-volt/25 bg-graphite px-6 py-12 sm:px-12 sm:py-16">
          <span aria-hidden="true" className="led top-8 -right-16 w-1/3 rotate-[-20deg] opacity-40" />
          <p className="text-sm font-bold tracking-[0.2em] text-volt uppercase">Streetmob · mobilidade elétrica</p>
          <h2 id="cta-title" className="display mt-5 max-w-3xl text-[clamp(2.6rem,6.5vw,5rem)] text-chalk uppercase">Seu próximo veículo pode estar aqui</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-fog">Encontre o modelo que combina com sua rotina. Veja as opções e tire suas dúvidas diretamente com a loja.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/modelos" className="btn btn-volt"><ArrowUpRight size={19} aria-hidden="true" /> Explorar modelos</Link>
            <a href={whatsappLink(undefined, settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><WhatsAppIcon size={19} /> Falar no WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}
