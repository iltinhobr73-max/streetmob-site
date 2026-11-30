import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";

import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/format";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";

import { ExploreButton } from "./ExploreButton";
import { HeroVideo } from "./HeroVideo";

/**
 * Abertura editorial: mais contraste e foco no produto real da loja.
 * Mantém o vídeo e o poster originais, sem recriar ou substituir imagens.
 */
export function Hero({ settings }: { settings: StoreSettings }) {
  return (
    <section
      aria-labelledby="hero-titulo"
      className="relative isolate min-h-[740px] overflow-hidden bg-ink sm:min-h-[780px] lg:min-h-[700px] lg:h-[min(880px,100svh)]"
    >
      <HeroVideo />

      {/* As máscaras preservam a cena original, dando contraste às informações. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#070807_0%,rgb(7_8_7/0.98)_11%,rgb(7_8_7/0.68)_31%,rgb(7_8_7/0.06)_56%,rgb(7_8_7/0.75)_79%,#070807_100%)] lg:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#070807_0%,rgb(7_8_7/0.99)_22%,rgb(7_8_7/0.93)_39%,rgb(7_8_7/0.35)_64%,transparent_100%),linear-gradient(180deg,rgb(7_8_7/0.3)_0%,transparent_34%,transparent_78%,#070807_100%)] lg:block"
      />

      <div className="container-x relative z-10 flex min-h-[740px] flex-col pt-28 pb-9 sm:min-h-[780px] sm:pt-32 lg:h-full lg:min-h-[700px] lg:justify-center lg:pt-20 lg:pb-20">
        <div className="max-w-xl lg:max-w-[610px]">
          <div className="inline-flex items-center gap-3 text-[0.7rem] font-bold tracking-[0.19em] text-volt uppercase sm:text-xs">
            <span className="block h-px w-7 bg-volt" aria-hidden="true" />
            Mobilidade elétrica em Pedro Leopoldo
          </div>

          <h1
            id="hero-titulo"
            className="mt-6 max-w-[13ch] font-display text-[clamp(3.1rem,9vw,6rem)] leading-[0.93] font-extrabold tracking-[-0.018em] text-chalk uppercase [text-wrap:balance] sm:mt-7 lg:max-w-[12ch]"
          >
            {settings.heroTitle}
          </h1>

          <p className="mt-6 max-w-[39ch] text-base leading-relaxed text-chalk/85 sm:text-lg lg:mt-7">
            {settings.heroSubtitle}
          </p>

          <p className="mt-4 text-sm font-medium tracking-wide text-fog">
            Bicicletas elétricas <span className="mx-1 text-volt">·</span> Scooters <span className="mx-1 text-volt">·</span> Motinhas
          </p>
        </div>

        <div className="mt-auto flex w-full max-w-xl flex-col gap-3 pt-10 sm:flex-row sm:items-center lg:mt-10 lg:pt-0">
          <ExploreButton target="#explorar" />
          <a
            href={whatsappLink(undefined, settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost min-h-13 w-full border border-white/20 bg-ink/60 px-6 text-sm backdrop-blur-md sm:w-auto"
          >
            <WhatsAppIcon size={19} />
            Conversar com a loja
          </a>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/15 pt-5 text-xs text-fog sm:text-sm lg:absolute lg:inset-x-8 lg:bottom-8">
          <span className="inline-flex items-center gap-2">
            <MapPin size={15} className="text-volt" aria-hidden="true" />
            {settings.address}
          </span>
          <a href="#explorar" className="inline-flex shrink-0 items-center gap-2 text-chalk/80 transition-colors hover:text-volt">
            Conheça os modelos
            <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <a href="/modelos" aria-label="Ver o catálogo completo" className="absolute right-5 top-28 z-10 hidden items-center gap-2 text-sm text-chalk/70 transition-colors hover:text-volt xl:inline-flex">
        Catálogo completo <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </section>
  );
}
