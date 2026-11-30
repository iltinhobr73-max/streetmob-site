"use client";

import { useStoreSettings } from "@/components/layout/StoreSettingsProvider";
import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/format";

export function WhatsAppFab() {
  const settings = useStoreSettings();
  return (
    <a
      href={whatsappLink(undefined, settings.whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar com a Streetmob no WhatsApp"
      className="fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_-6px_rgb(37_211_102/0.6)] transition-transform duration-300 hover:scale-105 active:scale-95 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
