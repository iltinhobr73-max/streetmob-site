import type { StoreSettings } from "@/lib/storeSettingsDefaults";
import { MapPin, Star } from "lucide-react";

import { WhatsAppIcon } from "@/components/icons";
import { HoursList } from "@/components/store/HoursList";
import { OpenStatus } from "@/components/store/OpenStatus";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { Reveal } from "@/components/ui/Reveal";
import { store } from "@/config/store";
import { whatsappLink } from "@/lib/format";

export function VisitStore({ settings }: { settings: StoreSettings }) {
  return (
    <section aria-labelledby="visite-titulo" className="bg-ink py-20 sm:py-28">
      <div className="container-x grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <ParallaxImage
          src="/img/loja.jpg"
          alt="Showroom da Streetmob com scooter elétrica branca, bicicleta e capacetes"
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="aspect-[4/3] rounded-[1.75rem] border border-steel"
        />
        <Reveal>
          <h2 id="visite-titulo" className="display text-[clamp(2.3rem,6vw,4rem)] text-chalk uppercase">
            {settings.aboutTitle}
          </h2>
          <p className="mt-4 flex items-center gap-2 text-lg text-fog">
            <MapPin size={20} className="text-volt" aria-hidden="true" />
            {settings.address}
          </p>
          <p className="mt-4 max-w-[46ch] text-fog">
            {settings.aboutText}
          </p>

          <div className="mt-8">
            <OpenStatus />
            <HoursList hours={settings.hours} className="mt-4 max-w-md" />
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-volt">
              <MapPin size={18} aria-hidden="true" />
              Como chegar
            </a>
            <a href={whatsappLink(undefined, settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <WhatsAppIcon size={18} />
              Chamar no WhatsApp
            </a>
            <a href={settings.reviewUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <Star size={18} aria-hidden="true" />
              Avalie no Google
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
