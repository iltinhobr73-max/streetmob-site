import { MapPin, Star } from "lucide-react";
import type { Metadata } from "next";

import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { HoursList } from "@/components/store/HoursList";
import { OpenStatus } from "@/components/store/OpenStatus";
import { getStoreSettings } from "@/lib/storeSettings";
import { whatsappLink } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    title: "Contato",
    description: `Fale com ${settings.name} pelo WhatsApp ${settings.phoneDisplay}, siga ${settings.instagramHandle} e visite a loja em ${settings.address}.`,
    alternates: { canonical: "/contato" },
  };
}

function channelsFor(settings: Awaited<ReturnType<typeof getStoreSettings>>) {
  return [
  {
    href: whatsappLink(undefined, settings.whatsapp),
    icon: WhatsAppIcon,
    title: "WhatsApp",
    detail: settings.phoneDisplay,
    action: "Iniciar conversa",
  },
  {
    href: settings.instagramUrl,
    icon: InstagramIcon,
    title: "Instagram",
    detail: settings.instagramHandle,
    action: "Ver novidades",
  },
  {
    href: settings.mapsUrl,
    icon: MapPin,
    title: "Endereço",
    detail: settings.address,
    action: "Abrir no Google Maps",
  },
] as const;
}

export default async function ContatoPage() {
  const settings = await getStoreSettings();
  const channels = channelsFor(settings);
  return (
    <div className="relative overflow-hidden pt-28 pb-24 sm:pt-32">
      <span aria-hidden="true" className="led top-28 -left-20 w-[50%] -rotate-[12deg] opacity-50" />
      <div className="container-x">
        <h1 className="display text-[clamp(2.8rem,8vw,5.5rem)] text-chalk uppercase">Fale com a gente</h1>
        <p className="mt-3 max-w-[52ch] text-lg text-fog">
          Tire dúvidas sobre modelos, autonomia, recarga ou pagamento. A resposta mais rápida é pelo WhatsApp.
        </p>

        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {channels.map(({ href, icon: Icon, title, detail, action }) => (
            <li key={title}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-[1.5rem] border border-steel bg-graphite p-6 transition-[border-color,box-shadow] duration-300 hover:border-volt/60 hover:shadow-[0_0_40px_-14px_rgb(143_227_58/0.6)]"
              >
                <Icon size={28} className="text-volt" aria-hidden="true" />
                <h2 className="display mt-5 text-3xl text-chalk">{title}</h2>
                <p className="mt-1 text-lg text-fog">{detail}</p>
                <span className="mt-6 text-sm font-semibold text-chalk underline decoration-volt underline-offset-4 group-hover:text-volt">
                  {action}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="overflow-hidden rounded-[1.5rem] border border-steel bg-carbon">
            <iframe
              title={`Mapa da Streetmob em ${settings.address}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`}
              className="aspect-[4/3] w-full grayscale-[0.4] invert-[0.9] hue-rotate-180 sm:aspect-[16/10]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="rounded-[1.5rem] border border-steel bg-graphite p-6 sm:p-8">
            <h2 className="display text-3xl text-chalk uppercase">Horário de funcionamento</h2>
            <div className="mt-5">
              <OpenStatus />
            </div>
            <HoursList hours={settings.hours} className="mt-4" />
            <a href={settings.reviewUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-8 w-full">
              <Star size={18} aria-hidden="true" />
              Avalie no Google
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
