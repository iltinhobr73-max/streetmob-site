"use client";

import { Heart, Menu, X } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { useStoreSettings } from "@/components/layout/StoreSettingsProvider";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { useOverlay } from "@/components/layout/SmoothScroll";
import { navLinks } from "@/config/store";
import { useFavoriteIds } from "@/lib/favorites";
import { whatsappLink } from "@/lib/format";
import { EASE_OUT_EXPO } from "@/lib/motion";

function FavoritesLink({ onClick }: { onClick?: () => void }) {
  const ids = useFavoriteIds();
  const count = ids.length;
  return (
    <Link
      href="/favoritos"
      onClick={onClick}
      aria-label={count ? `Favoritos (${count})` : "Favoritos"}
      className="relative grid size-11 place-items-center rounded-full text-chalk transition-colors hover:text-volt"
    >
      <Heart size={22} strokeWidth={1.8} />
      {count > 0 && (
        <span className="absolute top-1 right-0.5 grid min-w-5 place-items-center rounded-full bg-volt px-1 text-[11px] leading-5 font-bold text-ink">
          {count}
        </span>
      )}
    </Link>
  );
}

const noopSubscribe = () => () => {};

export function Header() {
  const settings = useStoreSettings();
  const routerPath = usePathname();
  // O destaque do link atual e o fundo transparente da página inicial só são
  // aplicados depois de a página carregar no navegador. Assim o HTML do servidor
  // nunca difere do navegador (na Vercel o servidor pode ver outro endereço
  // para "/", o que causava o erro de hidratação #418).
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const pathname = hydrated ? routerPath : null;
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  // Fecha o menu sempre que a página muda (inclusive com voltar/avançar do navegador).
  const [menuPath, setMenuPath] = useState(routerPath);
  if (menuPath !== routerPath) {
    setMenuPath(routerPath);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 160 && y > lastY.current);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu aberto: trava o scroll da página e fecha com Esc.
  useOverlay(open, () => setOpen(false));

  // Antes de carregar, começa transparente (a maioria das visitas chega pela página inicial).
  const transparent = (pathname === null || pathname === "/") && !scrolled && !open;
  const close = () => setOpen(false);
  const isActive = (href: string) =>
    pathname !== null && (href === "/" ? pathname === "/" : !href.includes("?") && pathname.startsWith(href));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-expo)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${transparent ? "border-b border-transparent bg-transparent" : "border-b border-steel/70 bg-ink/80 backdrop-blur-xl"}`}
      >
        <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-[72px]">
          <Link href="/" onClick={close} className="flex items-center gap-3" aria-label="Streetmob, página inicial">
            <Image src={settings.logoUrl} alt="" width={44} height={44} loading="eager" className="size-11 rounded-full" />
            <span className="display text-[1.45rem] tracking-tight">
              STREET<span className="text-volt">MOB</span>
            </span>
          </Link>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className="relative rounded-full px-3.5 py-2 text-[0.93rem] text-fog transition-colors hover:text-chalk aria-[current=page]:text-chalk"
                  >
                    {l.label}
                    {isActive(l.href) && (
                      <span className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-volt shadow-[0_0_10px_rgb(143_227_58/0.8)]" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <FavoritesLink onClick={close} />
            <a
              href={whatsappLink(undefined, settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-volt ml-2 hidden min-h-11 px-5 text-sm lg:inline-flex"
            >
              <WhatsAppIcon size={18} />
              Chamar no WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              className="grid size-11 place-items-center rounded-full text-chalk lg:hidden"
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            id="menu-mobile"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink pt-16 lg:hidden"
          >
            <span className="led top-[22%] -left-10 w-[70%] -rotate-[24deg] opacity-70" />
            <nav aria-label="Menu móvel" className="container-x flex-1 pt-10">
              <ul className="space-y-1">
                {navLinks.map((l, i) => (
                  <m.li
                    key={l.href}
                    initial={reduce ? false : { opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: EASE_OUT_EXPO }}
                  >
                    <Link
                      href={l.href}
                      onClick={close}
                      className="display block py-2 text-[2.6rem] text-chalk uppercase transition-colors hover:text-volt"
                    >
                      {l.label}
                    </Link>
                  </m.li>
                ))}
              </ul>
            </nav>
            <div className="container-x space-y-3 pt-8 pb-10">
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-volt w-full">
                <WhatsAppIcon size={20} />
                Chamar no WhatsApp
              </a>
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full">
                <InstagramIcon size={20} />
                {settings.instagramHandle}
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
