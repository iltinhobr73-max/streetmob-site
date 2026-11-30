import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { JsonLd } from "@/components/seo/JsonLd";
import { store } from "@/config/store";
import { localBusinessJsonLd } from "@/lib/seo";

import "./globals.css";

const display = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  // Só o peso e o estilo usados nos títulos: um único arquivo de fonte para baixar.
  weight: "800",
  style: "italic",
  display: "swap",
});

const sans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const description =
  "Bicicletas, scooters e motinhas elétricas em Pedro Leopoldo / MG. Veja os modelos, preços e fale com a Streetmob pelo WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(store.siteUrl),
  title: {
    default: "Streetmob | Bicicletas, scooters e motinhas elétricas em Pedro Leopoldo",
    template: "%s | Streetmob",
  },
  description,
  applicationName: "Streetmob",
  keywords: [
    "bicicleta elétrica",
    "scooter elétrica",
    "motinha elétrica",
    "Pedro Leopoldo",
    "mobilidade elétrica",
    "Streetmob",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Streetmob",
    title: "Streetmob | Mobilidade elétrica em Pedro Leopoldo",
    description,
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Scooter elétrica no showroom da Streetmob" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Streetmob | Mobilidade elétrica em Pedro Leopoldo",
    description,
    images: ["/img/og.jpg"],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#070807",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <a
          href="#conteudo"
          className="sr-only z-[60] rounded-full bg-volt px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Pular para o conteúdo
        </a>
        <MotionProvider>
          <SmoothScroll />
          <Header />
          <main id="conteudo" className="flex-1">
            {children}
          </main>
          <Footer />
          <WhatsAppFab />
        </MotionProvider>
        <JsonLd data={localBusinessJsonLd()} />
      </body>
    </html>
  );
}
