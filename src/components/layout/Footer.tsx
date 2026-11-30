import type { StoreSettings } from "@/lib/storeSettingsDefaults";
import { MapPin } from "lucide-react";
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";

import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { HoursList } from "@/components/store/HoursList";
import { navLinks, store } from "@/config/store";
import { whatsappLink } from "@/lib/format";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer({ settings }: { settings: StoreSettings }) {
  return (
    <footer className="relative overflow-hidden border-t border-steel/70 bg-carbon">
      <span className="led top-0 left-[8%] w-[38%]" aria-hidden="true" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr] lg:py-20">
        <div>
          <Link href="/" className="inline-flex items-center gap-4" aria-label="Streetmob, página inicial">
            <Image src={settings.logoUrl} alt={`Logo ${settings.name}`} width={88} height={88} className="size-[88px] rounded-full" />
          </Link>
          <p className="display mt-6 max-w-xs text-3xl text-chalk uppercase">{store.slogans.closing}</p>
          <p className="mt-4 flex items-center gap-2 text-fog">
            <MapPin size={18} className="text-volt" aria-hidden="true" />
            <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-chalk">
              {settings.address}
            </a>
          </p>
          <div className="mt-6 flex gap-3">
            <a
              href={whatsappLink(undefined, settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp da Streetmob"
              className="icon-btn"
            >
              <WhatsAppIcon size={20} />
            </a>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram da Streetmob"
              className="icon-btn"
            >
              <InstagramIcon size={20} />
            </a>
            <a
              href={store.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Localização da Streetmob no Google Maps"
              className="icon-btn"
            >
              <MapPin size={20} />
            </a>
          </div>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="font-semibold text-chalk">Navegue</h2>
          <ul className="mt-4 grid gap-1">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1.5 text-fog transition-colors hover:text-volt">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-semibold text-chalk">Horário de funcionamento</h2>
          <HoursList hours={settings.hours} className="mt-3" />
          <a href={settings.reviewUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block text-fog underline decoration-steel underline-offset-4 hover:text-chalk hover:decoration-volt">
            Avalie a Streetmob no Google
          </a>
        </div>
      </div>

      <div className="border-t border-steel/70">
        <div className="container-x flex flex-col gap-2 py-6 text-sm text-fog sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear /> {settings.name}. Todos os direitos reservados.
          </p>
          <p className="display text-base tracking-wide text-fog uppercase">{store.slogans.signature}</p>
        </div>
      </div>
    </footer>
  );
}
