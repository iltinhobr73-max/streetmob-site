"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const POSTER = "/video/poster.jpg";

// Celular/tablet: o vídeo vertical cobre a tela, um pouco abaixo do topo para
// o texto ficar sobre o teto escuro. Desktop: coluna vertical à direita, com as
// laterais esmaecendo sobre um fundo desfocado.
const FRAME =
  "absolute inset-x-0 top-[12%] bottom-0 h-[88%] w-full object-cover lg:inset-y-0 lg:right-auto lg:left-[71%] lg:h-full lg:aspect-[9/16] lg:w-auto lg:-translate-x-1/2 lg:[mask-image:linear-gradient(90deg,transparent,#000_16%,#000_84%,transparent)]";

/**
 * Vídeo de abertura. Toca uma vez e para no último quadro (a scooter de
 * frente). Com "movimento reduzido" ativado, ou se o navegador bloquear o
 * autoplay, mostra a imagem estática no lugar.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = usePrefersReducedMotion();
  const [blocked, setBlocked] = useState(false);
  const mode = reduce || blocked ? "image" : "video";

  useEffect(() => {
    if (reduce) return;
    ref.current?.play().catch(() => setBlocked(true));
  }, [reduce]);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <Image
        src={POSTER}
        alt=""
        fill
        // Fica desfocado: uma versão pequena basta.
        sizes="256px"
        quality={40}
        className="hidden scale-110 object-cover opacity-40 blur-2xl lg:block"
      />
      {mode === "video" ? (
        <video ref={ref} className={FRAME} muted playsInline preload="metadata" disablePictureInPicture>
          <source src="/video/intro.webm" type="video/webm" />
          <source src="/video/intro.mp4" type="video/mp4" />
        </video>
      ) : (
        <div className={FRAME}>
          <Image src={POSTER} alt="" fill sizes="(min-width: 1024px) 56vh, 100vw" className="object-cover" />
        </div>
      )}
    </div>
  );
}
