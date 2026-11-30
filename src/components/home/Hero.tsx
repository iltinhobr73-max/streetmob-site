import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/format";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";
import { ExploreButton } from "./ExploreButton";

/** A imagem vem do próprio catálogo; nenhum arquivo do veículo é editado. */
export function Hero({ settings, photo, model }: { settings: StoreSettings; photo?: string; model?: string }) {
  return (
    <section aria-labelledby="hero-titulo" className="relative isolate overflow-hidden bg-[#0b0d0b]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_74%_50%,rgb(143_227_58/0.055),transparent_53%)]" aria-hidden="true" />
      <div className="container-x relative grid min-h-[690px] items-center gap-5 pt-28 pb-12 sm:min-h-[740px] lg:min-h-[650px] lg:grid-cols-[minmax(0,0.93fr)_minmax(0,1.07fr)] lg:gap-10 lg:pt-28 lg:pb-20">
        <div className="relative z-10 max-w-[580px] lg:py-12">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.19em] text-volt uppercase">
            <span className="h-px w-7 bg-volt" aria-hidden="true" />
            STREETMOB · MOBILIDADE ELÉTRICA
          </p>
          <h1 id="hero-titulo" className="mt-6 max-w-[15ch] font-display text-[clamp(3.1rem,7.2vw,5.5rem)] leading-[0.98] font-extrabold tracking-[-0.015em] text-chalk uppercase [text-wrap:balance]">
            {settings.heroTitle}
          </h1>
          <p className="mt-6 max-w-[43ch] text-base leading-relaxed text-[#c5cbc3] sm:text-lg">
            {settings.heroSubtitle}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ExploreButton target="#explorar" />
            <a href={whatsappLink(undefined, settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full border border-white/20 bg-transparent text-sm sm:w-auto">
              <WhatsAppIcon size={19} /> Falar com a Streetmob
            </a>
          </div>
          <p className="mt-7 flex items-center gap-2 text-xs text-fog sm:text-sm">
            <MapPin size={16} aria-hidden="true" className="text-volt" /> {settings.address}
          </p>
        </div>

        <div className="relative mx-auto flex w-full max-w-[650px] flex-col lg:max-w-none">
          <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#181c18] sm:aspect-[6/4] lg:aspect-[5/5] xl:aspect-[6/5]">
            <Image
              src={photo || "/img/loja.jpg"}
              alt={model ? `Veículo Streetmob: ${model}` : "Interior da loja Streetmob"}
              fill
              priority
              sizes="(min-width: 1280px) 48vw, (min-width: 1024px) 50vw, 100vw"
              className="object-contain"
            />
          </div>
          <div className="mt-4 flex items-center justify-between gap-4 text-sm">
            <span className="min-w-0 truncate font-medium text-fog">{model ? `Em destaque · ${model}` : "Conheça a Streetmob"}</span>
            <Link href="/modelos" className="inline-flex shrink-0 items-center gap-2 font-semibold text-volt transition-colors hover:text-volt-soft">
              Ver catálogo <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
