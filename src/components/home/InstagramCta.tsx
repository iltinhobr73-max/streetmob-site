import type { StoreSettings } from "@/lib/storeSettingsDefaults";
import { InstagramIcon } from "@/components/icons";
import { Reveal } from "@/components/ui/Reveal";
import { store } from "@/config/store";

export function InstagramCta({ settings }: { settings: StoreSettings }) {
  return (
    <section aria-labelledby="insta-titulo" className="bg-ink pb-20 sm:pb-28">
      <div className="container-x">
        <Reveal>
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col items-start gap-6 overflow-hidden rounded-[1.75rem] border border-steel bg-[radial-gradient(120%_140%_at_100%_0%,rgb(143_227_58/0.16),transparent_55%),var(--color-graphite)] p-8 transition-[border-color,box-shadow] duration-500 hover:border-volt/70 hover:shadow-[0_0_60px_-18px_rgb(143_227_58/0.6)] sm:p-12 md:flex-row md:items-center md:justify-between"
          >
            <span aria-hidden="true" className="led top-6 -left-10 w-1/2 -rotate-[8deg] opacity-50 transition-opacity group-hover:opacity-100" />
            <div>
              <h2 id="insta-titulo" className="display text-[clamp(2.1rem,5vw,3.5rem)] text-chalk uppercase">
                Fique por dentro das novidades
              </h2>
              <p className="mt-3 max-w-[44ch] text-fog">
                Chegadas de modelos, vídeos de test-ride e condições especiais aparecem primeiro no nosso Instagram.
              </p>
            </div>
            <span className="btn btn-volt shrink-0">
              <InstagramIcon size={20} />
              Seguir {settings.instagramHandle}
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
