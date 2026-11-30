import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/format";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";

/**
 * GT-S: fotografia real oficial LAF quando não houver imagem autêntica cadastrada no painel.
 * A animação envolve o contêiner e não modifica a fotografia do veículo.
 */
export function Hero({ settings, photo, model }: { settings: StoreSettings; photo?: string; model?: string }) {
  const image = photo || "https://www.lafbrasil.com.br/_next/image?q=90&url=%2Fmodelos%2Fscooters%2Ffotos%2Fgt-s-lateral-v2.webp&w=3840";
  const displayName = model || "LAF GT-S";

  return (
    <section aria-labelledby="hero-titulo" className="relative isolate overflow-hidden bg-[#0c100e]">
      <div className="container-x relative grid min-h-[680px] items-center gap-8 pt-28 pb-14 sm:min-h-[740px] sm:gap-10 sm:pt-32 lg:min-h-[680px] lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-12 lg:pt-28 lg:pb-24">
        <div className="relative z-10 max-w-[590px]">
          <div className="hero-enter hero-enter-first flex items-center gap-3 text-[11px] font-bold tracking-[0.17em] text-[#9fe35d] uppercase sm:text-xs">
            <span aria-hidden="true" className="h-px w-7 bg-[#9fe35d]" />
            STREETMOB / MOBILIDADE ELÉTRICA
          </div>

          <h1 id="hero-titulo" className="hero-enter hero-enter-second mt-6 max-w-[13ch] font-display text-[clamp(3rem,7.4vw,5.7rem)] leading-[0.98] font-extrabold tracking-[-0.02em] text-chalk uppercase [text-wrap:balance] sm:mt-7">
            {settings.heroTitle}
          </h1>

          <p className="hero-enter hero-enter-third mt-5 max-w-[43ch] text-[15px] leading-[1.7] text-[#c5cfc5] sm:mt-6 sm:text-[17px]">
            {settings.heroSubtitle}
          </p>

          <div className="hero-enter hero-enter-fourth mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/modelos" className="btn btn-volt min-h-12 w-full px-7 text-sm font-bold sm:w-auto">
              Explorar modelos <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <a href={whatsappLink(undefined, settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn min-h-12 w-full border border-white/20 bg-transparent px-7 text-sm text-chalk hover:border-white/50 sm:w-auto">
              <WhatsAppIcon size={18} /> Falar com a loja
            </a>
          </div>
          <p className="hero-enter hero-enter-fourth mt-7 flex items-center gap-2 text-xs text-[#9ca99d] sm:text-sm">
            <MapPin size={15} className="shrink-0 text-[#9fe35d]" aria-hidden="true" />
            {settings.address}
          </p>
        </div>

        <div className="hero-gts-stage relative mx-auto w-full max-w-[700px] lg:max-w-none">
          <div className="hero-gts-frame relative isolate aspect-[5/4] overflow-hidden rounded-[22px] border border-white/10 bg-[#e8ebe8] sm:aspect-[6/4] lg:aspect-[5/5] xl:aspect-[6/5]">
            <div aria-hidden="true" className="hero-gts-backlight pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_62%_70%,rgb(143_227_58/0.13),transparent_58%)]" />
            <Image
              src={image}
              alt={`${displayName} — fotografia real do modelo elétrico`}
              fill
              priority
              sizes="(min-width: 1280px) 48vw, (min-width: 1024px) 50vw, 100vw"
              quality={80}
              className="hero-gts-machine object-contain"
            />
            <div aria-hidden="true" className="hero-gts-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/10" />
          </div>
          <div className="hero-gts-caption mt-4 flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm text-[#abb6ac]">
              {`Em destaque · ${displayName}`}
            </p>
            <Link href="/modelos" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#a1eb62] transition-colors hover:text-white">
              Ver catálogo <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
