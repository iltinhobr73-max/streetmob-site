import Link from "next/link";

import { WhatsAppIcon } from "@/components/icons";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { whatsappLink } from "@/lib/format";

export default function NotFound() {
  return (
    <SiteChrome>
      <div className="relative flex min-h-[80svh] items-center overflow-hidden pt-24 pb-16">
        <span aria-hidden="true" className="led top-1/3 -left-10 w-[60%] -rotate-[18deg] opacity-60" />
        <span aria-hidden="true" className="led right-0 bottom-1/4 w-[40%] rotate-[14deg] opacity-40" />
        <div className="container-x relative">
          <p className="display text-[clamp(6rem,24vw,14rem)] text-volt/90 [text-shadow:0_0_40px_rgb(143_227_58/0.45)]">404</p>
          <h1 className="display mt-2 text-[clamp(2.2rem,6vw,4rem)] text-chalk uppercase">Essa rota não existe</h1>
          <p className="mt-4 max-w-[46ch] text-lg text-fog">
            O endereço pode ter mudado ou o modelo saiu do catálogo. Veja os modelos disponíveis ou pergunte pelo WhatsApp.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/modelos" className="btn btn-volt">
              Ver modelos
            </Link>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <WhatsAppIcon size={18} />
              Chamar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </SiteChrome>
  );
}
