import { ChevronDown } from "lucide-react";
import Image from "next/image";

import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/format";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";
import { store } from "@/config/store";

import { ExploreButton } from "./ExploreButton";
import { HeroScrollFade } from "./HeroScrollFade";
import { HeroVideo } from "./HeroVideo";



// Desktop: linhas de LED que estendem para a tela toda as luzes que acendem no
// vídeo. (No celular o vídeo ocupa a tela e já tem as próprias linhas.)
const STREAKS = [
  { top: "24%", width: "70vw", angle: "-24deg", delay: 0.05 },
  { top: "60%", width: "55vw", angle: "-31deg", delay: 0.3 },
  { top: "42%", width: "85vw", angle: "18deg", delay: 0.55 },
];

const delay = (s: number) => ({ animationDelay: `${s}s` });

export function Hero({ settings }: { settings: StoreSettings }) {
  const headline = settings.heroTitle.split(" ");
  return (
    <section aria-labelledby="hero-titulo" className="relative isolate h-svh min-h-[640px] overflow-hidden bg-ink">
      <HeroVideo />

      {/* Celular: escurece o topo (texto) e a base, deixando a scooter no centro. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-ink)_0%,var(--color-ink)_12%,rgb(7_8_7/0.6)_36%,rgb(7_8_7/0)_56%,rgb(7_8_7/0.2)_74%,var(--color-ink)_100%)] lg:hidden"
      />
      {/* Desktop: escurece a esquerda (texto) e a base. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[linear-gradient(90deg,var(--color-ink)_0%,rgb(7_8_7/0.85)_30%,rgb(7_8_7/0)_58%),linear-gradient(180deg,rgb(7_8_7/0.5)_0%,transparent_20%,transparent_75%,var(--color-ink)_100%)] lg:block"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
        {STREAKS.map((s) => (
          <span
            key={s.top}
            className="led hero-streak left-1/2 -ml-[35vw]"
            style={{ top: s.top, width: s.width, ["--angle" as string]: s.angle, ...delay(s.delay) }}
          />
        ))}
      </div>

      {/*
        Sequência: primeiro só o vídeo (a garagem acende, ~1 s); o texto entra
        quando a scooter aparece.
      */}
      <HeroScrollFade className="container-x relative z-10 flex h-full flex-col items-center pt-20 pb-24 text-center sm:pt-24 sm:pb-16 lg:items-start lg:justify-center lg:pt-16 lg:pb-16 lg:text-left">
        <Image
          src={settings.logoUrl}
          alt={`Logo ${settings.name}`}
          width={112}
          height={112}
          loading="eager"
          className="hero-badge size-20 rounded-full shadow-[0_0_60px_-10px_rgb(143_227_58/0.6)] sm:size-24 lg:size-28"
          style={delay(0.8)}
        />

        <h1
          id="hero-titulo"
          className="display mt-5 max-w-[13ch] text-[clamp(2.6rem,8.6vw,6.25rem)] text-chalk uppercase [text-shadow:0_2px_24px_rgb(0_0_0/0.7)] lg:mt-8 lg:max-w-[11ch]"
        >
          {headline.map((word, i) => (
            <span key={word} className="hero-rise mr-[0.22em] last:mr-0" style={delay(1 + i * 0.1)}>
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
        <p className="hero-rise mt-5 hidden max-w-[40ch] text-lg text-fog lg:block" style={delay(1.6)}>
          {settings.heroSubtitle}
        </p>

        <div className="hero-rise mt-auto flex flex-wrap items-center justify-center gap-3 lg:mt-10 lg:justify-start" style={delay(1.8)}>
          <ExploreButton target="#explorar" />
          <a href={whatsappLink(undefined, settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost min-h-14 bg-ink/50 text-base backdrop-blur">
            <WhatsAppIcon size={19} /> Falar com a loja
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
