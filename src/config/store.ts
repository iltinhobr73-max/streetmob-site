/**
 * Todos os dados da loja ficam AQUI. Para trocar telefone, links, horários ou
 * textos do site, edite somente este arquivo.
 */

export const store = {
  name: "Streetmob",
  segment: "Bicicletas, scooters e motinhas elétricas",
  city: "Pedro Leopoldo",
  state: "MG",
  cityLabel: "Pedro Leopoldo / MG",
  /** URL pública do site (SEO, sitemap e links do WhatsApp). Definida em next.config.ts. */
  siteUrl: process.env.SITE_URL ?? "http://localhost:3000",

  whatsapp: {
    /** Somente dígitos, com DDI e DDD. */
    number: "5531996852955",
    display: "(31) 99685-2955",
    defaultMessage: "Olá, Streetmob! Vim pelo site e quero saber mais sobre os modelos.",
  },
  instagram: {
    handle: "@streetmob.pl",
    url: "https://www.instagram.com/streetmob.pl",
  },
  mapsUrl: "https://maps.app.goo.gl/GVWGrV7MpjF6ZGKY6",
  /** Mapa incorporado na página de contato (busca pelo nome da loja na cidade). */
  mapsEmbedUrl:
    "https://www.google.com/maps?q=Streetmob%2C%20Pedro%20Leopoldo%20-%20MG&output=embed",
  reviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJLZJ5ay5hpgARTly1mDT0DHE",

  /**
   * Horário de funcionamento. day: 0 = domingo ... 6 = sábado.
   * Horas no formato "HH:MM" (fuso America/Sao_Paulo).
   */
  timezone: "America/Sao_Paulo",
  hours: [
    { label: "Segunda a sexta", days: [1, 2, 3, 4, 5], open: "09:00", close: "18:00" },
    { label: "Sábado", days: [6], open: "09:00", close: "14:00" },
    { label: "Domingo", days: [0], open: null, close: null },
  ] as const,

  slogans: {
    hero: "Mobilidade elétrica. Estilo. Liberdade.",
    nextLevel: "Seu próximo nível de mobilidade começa aqui.",
    quality: "Qualidade, atitude e liberdade sobre duas rodas.",
    closing: "Movimente sua vida. Vá de Streetmob.",
    signature: "Feito para quem não para",
  },

  differentials: [
    {
      title: "Atendimento de qualidade",
      text: "Você conversa com quem entende de mobilidade elétrica e sai sabendo qual modelo combina com a sua rotina.",
    },
    {
      title: "Confiança em cada escolha",
      text: "Modelos selecionados, procedência clara e orientação honesta sobre autonomia, recarga e manutenção.",
    },
    {
      title: "Sua mobilidade em primeiro lugar",
      text: "Do primeiro contato ao pós-venda, a gente acompanha você para que seu veículo esteja sempre pronto para rodar.",
    },
  ],
} as const;

export const navLinks = [
  { href: "/", label: "Início" },
  { href: "/modelos", label: "Modelos" },
  { href: "/modelos?categoria=bicicleta", label: "Bicicletas" },
  { href: "/modelos?categoria=scooter", label: "Scooters" },
  { href: "/modelos?categoria=motinha", label: "Motinhas" },
  { href: "/contato", label: "Contato" },
] as const;
