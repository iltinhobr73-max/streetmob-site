"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/** Cena com o recorte real enviado pelo cliente, guardado no próprio repositório. */
export function ScooterHeroScene() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const motionPref = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPref.matches) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let raf = 0;
    let nextMouseX = 0;
    let nextMouseY = 0;

    function update() {
      raf = 0;
      if (!root) return;
      const scroll = Math.min(Math.max(window.scrollY / 720, 0), 1);
      root.style.setProperty("--cs-scroll-scale", String(1 + scroll * 0.08));
      root.style.setProperty("--cs-pointer-x", `${nextMouseX}px`);
      root.style.setProperty("--cs-pointer-y", `${nextMouseY}px`);
      root.style.setProperty("--cs-bg-x", `${-nextMouseX * 0.35}px`);
      root.style.setProperty("--cs-bg-y", `${-nextMouseY * 0.35}px`);
    }

    function schedule() {
      if (!raf) raf = window.requestAnimationFrame(update);
    }

    function pointerMove(event: PointerEvent) {
      if (!finePointer.matches || !root) return;
      const box = root.getBoundingClientRect();
      nextMouseX = ((event.clientX - box.left) / box.width - 0.5) * 20;
      nextMouseY = ((event.clientY - box.top) / box.height - 0.5) * 16;
      schedule();
    }

    function pointerOut() {
      nextMouseX = 0;
      nextMouseY = 0;
      schedule();
    }

    root.addEventListener("pointermove", pointerMove, { passive: true });
    root.addEventListener("pointerleave", pointerOut);
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      root.removeEventListener("pointermove", pointerMove);
      root.removeEventListener("pointerleave", pointerOut);
      window.removeEventListener("scroll", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const scooterImage = (reflection: boolean) => (
    <Image
      src="/img/scooter-cs.avif"
      alt={reflection ? "" : "Scooter GT-S branca e preta, recorte da foto real enviada pelo cliente"}
      fill
      priority={!reflection}
      fetchPriority={reflection ? "low" : "high"}
      unoptimized
      sizes="(max-width: 639px) 90vw, (max-width: 1199px) 50vw, 40vw"
      className="object-contain object-bottom"
      aria-hidden={reflection || undefined}
    />
  );

  return (
    <div ref={rootRef} className="cs-scene relative isolate w-full overflow-hidden" aria-label="Apresentação da scooter elétrica GT-S">
      <div aria-hidden="true" className="cs-scene-light pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="cs-led-line cs-led-line-one" />
      <div aria-hidden="true" className="cs-led-line cs-led-line-two" />
      <div aria-hidden="true" className="cs-scene-floor pointer-events-none absolute inset-x-0 bottom-0 h-[28%]" />
      <div aria-hidden="true" className="cs-floor-contact pointer-events-none absolute bottom-[19.5%] left-1/2 h-5 w-[52%] -translate-x-1/2 rounded-full" />

      <div className="cs-scene-depth absolute inset-0">
        <div className="cs-scooter-in absolute inset-0">
          <div className="cs-scooter-body absolute inset-0">
            <div className="cs-scooter-sprite absolute left-1/2 bottom-[21%] h-[78%] -translate-x-1/2">
              <div className="absolute inset-0">{scooterImage(false)}</div>
              {(
                <>
                  <div aria-hidden="true" className="cs-headlight pointer-events-none" />
                  <div aria-hidden="true" className="cs-headlight-flare pointer-events-none" />
                  <div aria-hidden="true" className="cs-body-glint pointer-events-none">
                    <span />
                  </div>
                </>
              )}
            </div>
            {(
              <div className="cs-scooter-reflection pointer-events-none absolute left-1/2 top-[79%] h-[78%] -translate-x-1/2" aria-hidden="true">
                {scooterImage(true)}
              </div>
            )}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/5" />
    </div>
  );
}
