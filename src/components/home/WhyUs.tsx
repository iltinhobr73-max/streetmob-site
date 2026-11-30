import { Handshake, Route, ShieldCheck } from "lucide-react";

import { LedLine } from "@/components/ui/LedLine";
import { Reveal, RevealItem } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { store } from "@/config/store";

const ICONS = [Handshake, ShieldCheck, Route];

export function WhyUs() {
  return (
    <section aria-labelledby="porque-titulo" className="relative overflow-hidden bg-carbon py-20 sm:py-28">
      <span aria-hidden="true" className="led top-10 -right-24 w-[55%] rotate-[-14deg] opacity-40" />
      <div className="container-x">
        <SectionHeading id="porque-titulo" title="Por que a Streetmob" intro={store.slogans.quality} />
        <Reveal stagger as="ul" className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {store.differentials.map((d, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <RevealItem as="li" key={d.title} className="relative">
                <LedLine className="static mb-7 w-full opacity-60" delay={0.15 * i} />
                <Icon size={30} strokeWidth={1.6} className="text-volt" aria-hidden="true" />
                <h3 className="display mt-5 text-[clamp(1.75rem,3vw,2rem)] text-chalk">{d.title}</h3>
                <p className="mt-3 max-w-[38ch] text-fog">{d.text}</p>
              </RevealItem>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
