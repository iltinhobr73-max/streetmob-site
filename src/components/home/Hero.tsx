import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";

import { WhatsAppIcon } from "@/components/icons";
import { HeroScrollFade } from "@/components/home/HeroScrollFade";
import { ScooterHeroScene } from "@/components/home/ScooterHeroScene";
import { whatsappLink } from "@/lib/format";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";

/** Hero automotiva com fotografia real da scooter enviada pela loja.
 * Nenhum frame de vídeo, IA generativa ou alteração na foto original.
 */
export function Hero({ settings }: { settings: StoreSettings }) {
  return (
    <section aria-labelledby="hero-titulo" className="relative isolate overflow-hidden bg-[#080a09]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,rgb(80_88_78/0.1),transparent_60%)]" />
      <div className="container-x relative z-10 grid min-h-[700px] gap-7 pt-24 pb-16 sm:pt-28 lg:min-h-[730px] lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:items-center lg:gap-6 lg:pt-24 lg:pb-20">
        <HeroScrollFade className="relative z-20 mx-auto flex w-full max-w-[590px] flex-col justify-center lg:mx-0">
          <p className="cs-copy cs-copy-one flex items-center gap-3 text-[11px] font-bold tracking-[.17em] text-[#a0e55e] uppercase sm:text-xs">
            <span aria-hidden="true" className="h-px w-7 bg-[#a0e55e]" />
            STREETMOB / MOBILIDADE ELÉTRICA
          </p>
          <h1 id="hero-titulo" className="cs-copy cs-copy-two mt-5 max-w-[13ch] font-display text-[clamp(3.05rem,7.5vw,5.8rem)] leading-[.97] font-extrabold tracking-[-.025em] text-chalk uppercase [text-wrap:balance] sm:mt-6">
            {settings.heroTitle}
          </h1>
          <p className="cs-copy cs-copy-three mt-5 max-w-[42ch] text-[15px] leading-[1.7] text-[#c2ccc3] sm:mt-6 sm:text-[17px]">
            {settings.heroSubtitle}
          </p>
          <div className="cs-copy cs-copy-four mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/modelos" className="btn btn-volt min-h-12 w-full px-7 text-sm font-bold sm:w-auto">
              Explorar modelos <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <a href={whatsappLink(undefined, settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn min-h-12 w-full border border-white/20 bg-transparent px-7 text-sm text-chalk hover:border-white/50 sm:w-auto">
              <WhatsAppIcon size={18} /> Falar com a loja
            </a>
          </div>
          <p className="cs-copy cs-copy-four mt-6 flex items-center gap-2 text-xs text-[#9ca89d] sm:text-sm">
            <MapPin size={15} className="shrink-0 text-[#9fe35d]" aria-hidden="true" />
            {settings.address}
          </p>
        </HeroScrollFade>
        <div className="relative z-10 -mx-4 sm:mx-0">
          <ScooterHeroScene />
          <div className="cs-caption mx-4 mt-3 flex items-center justify-between gap-2 text-xs text-[#aab4ab] sm:mx-0 sm:text-sm">
            <span>GT-S · Mobilidade elétrica</span>
            <Link href="/modelos" className="inline-flex items-center gap-1.5 font-semibold text-[#a5eb69] hover:text-white">
              Conheça os modelos <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
