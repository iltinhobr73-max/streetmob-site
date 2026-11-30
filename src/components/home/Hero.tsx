import { ChevronDown } from "lucide-react";
import Image from "next/image";

import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/format";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";

import { ExploreButton } from "./ExploreButton";
import { HeroScooter } from "./HeroScooter";
import { HeroScrollFade } from "./HeroScrollFade";

// Desktop: linhas de LED que cruzam a tela na abertura.
const STREAKS = [
  { top: "24%", width: "70vw", angle: "-24deg", delay: 0.05 },
  { top: "60%", width: "55vw", angle: "-31deg", delay: 0.3 },
  { top: "42%", width: "85vw", angle: "18deg", delay: 0.55 },
];

const delay = (s: number) => ({ animationDelay: `${s}s` });

/**
 * Abertura: cena com a foto real da scooter (HeroScooter) e os textos que o
 * dono edita no painel (Configurações: título, subtítulo, WhatsApp, logo).
 * O texto entra quando a scooter para.
 */
export function Hero({ settings }: { settings: StoreSettings }) {
  const words = settings.heroTitle.trim().split(/\s+/);

  return (
    <section aria-labelledby="hero-titulo" className="relative isolate h-svh min-h-[640px] overflow-hidden bg-ink">
      <HeroScooter />

      {/* Só a base escurece, para a cena terminar suave no preto da próxima seção. */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,var(--color-ink))]" />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
        {STREAKS.map((s) => (
          <span
            key={s.top}
            className="led hero-streak left-1/2 -ml-[35vw]"
            style={{ top: s.top, width: s.width, ["--angle" as string]: s.angle, ...delay(s.delay) }}
          />
        ))}
      </div>

      <HeroScrollFade className="container-x relative z-10 flex h-full flex-col items-center pt-20 pb-24 text-center sm:pt-24 sm:pb-16 lg:items-start lg:justify-center lg:pt-16 lg:pb-16 lg:text-left">
        <Image
          src={settings.logoUrl || "/img/logo.png"}
          alt={`Logo ${settings.name}`}
          width={112}
          height={112}
          loading="eager"
          className="hero-badge size-20 rounded-full shadow-[0_0_60px_-10px_rgb(143_227_58/0.6)] sm:size-24 lg:size-28"
          style={delay(0.8)}
        />

        <h1
          id="hero-titulo"
          className="display mt-5 max-w-[13ch] text-[clamp(2.4rem,8vw,5.75rem)] text-chalk uppercase [text-shadow:0_2px_24px_rgb(0_0_0/0.7)] lg:mt-8 lg:max-w-[12ch]"
        >
          {words.map((word, i) => (
            <span key={`${word}-${i}`} className="hero-rise mr-[0.22em] last:mr-0" style={delay(1 + i * 0.08)}>
              {word}
            </span>
          ))}
        </h1>

        <p
          className="hero-rise mt-4 text-[clamp(0.8rem,3vw,1.05rem)] font-semibold tracking-[0.24em] text-chalk/85 uppercase [text-shadow:0_1px_12px_rgb(0_0_0/0.9)] lg:mt-6"
          style={delay(1.5)}
        >
          Bicicletas <span className="text-volt">•</span> Scooters <span className="text-volt">•</span> Motinhas
        </p>
        {settings.heroSubtitle && (
          <p className="hero-rise mt-5 hidden max-w-[40ch] text-lg text-fog lg:block" style={delay(1.6)}>
            {settings.heroSubtitle}
          </p>
        )}

        <div className="hero-rise mt-auto flex flex-col items-center gap-3 sm:flex-row lg:mt-10" style={delay(1.8)}>
          <ExploreButton target="#explorar" />
          <a
            href={whatsappLink(undefined, settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost hidden min-h-14 bg-ink/40 backdrop-blur-sm sm:inline-flex"
          >
            <WhatsAppIcon size={18} />
            Falar com a loja
          </a>
        </div>
      </HeroScrollFade>

      <HeroScrollFade className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 sm:block">
        <span className="hero-rise flex-col items-center gap-1 text-xs text-fog sm:flex" style={delay(2.2)}>
          Role para conhecer
          <ChevronDown size={18} className="hero-cue text-volt" aria-hidden="true" />
        </span>
      </HeroScrollFade>
    </section>
  );
}
