import { readFileSync } from 'node:fs';

export const ORIGIN = 'https://' + readFileSync('src/CNAME', 'utf8').trim();
export const LANGS = ['en', 'es'];

// Each page has an English source at the root and a Spanish source in es/.
// Indexable pages enter the sitemap. Only pages with llms metadata enter the
// curated page lists and English full-text export.
export const PAGES = [
  {
    slug: 'index', modified: '2026-12-27', indexable: true,
    published: '2026-02-01', faq: true,
    priority: { en: 1.0, es: 0.9 },
    llms: {
      en: 'Overview / Home', es: 'Inicio', heading: 'Overview (Home)',
      summary: "The core argument, NYC's settled {{date.settled.month}} enforcement action and earlier cases, {{fact.bbbComplaints}}+ BBB complaints, what customers aren't told, an FAQ, and a step-by-step \"Take Action\" recourse toolkit.",
    },
    en: {
      title: "Extra Space Scam - Consumer Awareness | ExtraSpaceScam.com",
      description: "Consumer awareness resource on Extra Space Storage's pricing and market-consolidation practices, based on NYC's {{date.settled.month}} enforcement settlement, class actions, and {{fact.bbbComplaints}}+ Better Business Bureau complaints.",
      socialTitle: "It's Not a Storage Unit. It's a Trap.",
      socialDescription: "How Extra Space Storage's pricing and market consolidation are alleged to work against customers, based on NYC's {{date.settled.month}} enforcement settlement, class actions, and {{fact.bbbComplaints}}+ Better Business Bureau complaints.",
      twitterDescription: "How Extra Space Storage's pricing and market consolidation are alleged to work against customers, based on lawsuits and {{fact.bbbComplaints}}+ Better Business Bureau complaints.",
    },
    es: {
      title: "Estafa de Extra Space - Información para Consumidores | ExtraSpaceScam.com",
      description: "Recurso de información para consumidores sobre las prácticas de precios y consolidación de mercado de Extra Space Storage, basado en el acuerdo de cumplimiento de NYC de {{date.settled.month}}, demandas colectivas y más de {{fact.bbbComplaints}} quejas ante el Better Business Bureau.",
      socialTitle: "No Es Una Bodega. Es Una Trampa.",
      socialDescription: "Cómo se alega que los precios y la consolidación de mercado de Extra Space Storage perjudican a sus clientes, según el acuerdo de cumplimiento de NYC de {{date.settled.month}}, demandas colectivas y más de {{fact.bbbComplaints}} quejas ante el Better Business Bureau.",
      twitterDescription: "Cómo se alega que los precios y la consolidación de mercado de Extra Space Storage perjudican a sus clientes, según demandas y más de {{fact.bbbComplaints}} quejas ante el Better Business Bureau.",
    },
  },
  {
    slug: 'how-it-works', modified: '2026-12-27', indexable: true,
    priority: { en: 0.8, es: 0.7 },
    llms: {
      en: 'How It Works', es: 'Cómo Funciona',
      summary: "A deep dive on the business model in six chapters — the bait-and-switch playbook (4 steps), the tenant insurance business ({{fact.insurancePremiumsMillions}}M collected / {{fact.insuranceNetMillions}}M retained in 2025), the pricing algorithm (from the 2009 DPDM paper to the CEO's 2026 description of nightly repricing across {{fact.unitsMillions}} million units), \"The Platform Behind the Sign\" (how ManagementPlus turns {{fact.managedStores}} independently owned stores into stores priced by the same system), the acquisition/monopoly timeline, and Extra Space's own public statements with rebuttals.",
    },
    en: {
      title: "How It Works — Inside the Business Model | ExtraSpaceScam.com",
      description: "How Extra Space Storage's bait-and-switch playbook, tenant-insurance business, pricing algorithm, third-party management platform, and market consolidation work — with sources and the company's own statements.",
      socialTitle: "How Extra Space Storage's Model Works",
      socialDescription: "The bait-and-switch playbook, the tenant-insurance business, the pricing algorithm, market consolidation, and Extra Space's public responses — sourced.",
    },
    es: {
      title: "Cómo Funciona — Dentro del Modelo de Negocio | ExtraSpaceScam.com",
      description: "Cómo funcionan el manual del gancho y cambio, el negocio de seguros, el algoritmo de precios, la plataforma de administración para terceros y la consolidación de mercado de Extra Space Storage — con fuentes y las declaraciones de la propia empresa.",
      socialTitle: "Cómo Funciona el Modelo de Extra Space Storage",
      socialDescription: "El manual del gancho y cambio, el negocio de seguros, el algoritmo de precios, la consolidación de mercado y las respuestas públicas de Extra Space — con fuentes.",
    },
  },
  {
    slug: 'about', modified: '2026-12-27', indexable: true,
    priority: { en: 0.6, es: 0.5 },
    llms: {
      en: 'About', es: 'Acerca de',
      summary: "Why the site exists, the customer's story, and how readers can act or submit their own.",
    },
    en: {
      title: "About | ExtraSpaceScam.com",
      description: "Why ExtraSpaceScam.com exists: built by an Extra Space customer.",
      socialTitle: "About ExtraSpaceScam.com",
      socialDescription: "Built by an Extra Space customer.",
    },
    es: {
      title: "Acerca de | ExtraSpaceScam.com",
      description: "Por qué existe ExtraSpaceScam.com: construido por un cliente de Extra Space.",
      socialTitle: "Acerca de ExtraSpaceScam.com",
      socialDescription: "Construido por un cliente de Extra Space.",
    },
  },
  {
    slug: 'sources', modified: '2026-12-27', indexable: true,
    priority: { en: 0.5, es: 0.4 },
    llms: {
      en: 'Sources & Standards', es: 'Fuentes',
      summary: "Primary source list and editorial rules for how factual claims are verified and cited.",
    },
    en: {
      title: "Sources & Standards | ExtraSpaceScam.com",
      description: "Primary sources and editorial standards for ExtraSpaceScam.com: court filings, government records, company statements, and how factual claims are verified.",
      socialDescription: "Read the NYC complaint, court records, Extra Space Storage’s SEC filings and earnings call transcripts.",
    },
    es: {
      title: "Fuentes y Estándares | ExtraSpaceScam.com",
      description: "Fuentes primarias y estándares editoriales de ExtraSpaceScam.com: expedientes judiciales, registros gubernamentales, declaraciones de la empresa y cómo se verifican los hechos.",
      socialDescription: "Consulte la demanda de la Ciudad de Nueva York, los expedientes judiciales, los informes de Extra Space Storage ante la SEC y las transcripciones de sus llamadas de resultados.",
    },
  },
  {
    slug: 'privacy', modified: '2026-12-27', indexable: true,
    priority: { en: 0.3, es: 0.3 },
    changefreq: 'yearly',
    en: {
      title: "Privacy | ExtraSpaceScam.com",
      description: "What ExtraSpaceScam.com collects: only what you send us by email, and how we use it.",
      socialDescription: "What we collect and how we use it.",
    },
    es: {
      title: "Privacidad | ExtraSpaceScam.com",
      description: "Qué recopila ExtraSpaceScam.com: solo lo que usted nos envía por correo, y cómo lo usamos.",
      socialDescription: "Qué recopilamos y cómo lo usamos.",
    },
  },
  {
    slug: 'stories', modified: '2026-12-27', indexable: true,
    priority: { en: 0.5, es: 0.4 },
    en: {
      title: "Customer Stories | ExtraSpaceScam.com",
      description: "Readers share their experiences with Extra Space Storage, from rising rent and auction notices to unexpected charges and trying to recover family belongings.",
      socialDescription: "Renters and families describe rent increases, auctions, unexpected charges and efforts to recover belongings at Extra Space Storage.",
    },
    es: {
      title: "Historias de Clientes | ExtraSpaceScam.com",
      description: "Lectores cuentan sus experiencias con Extra Space Storage, desde aumentos de renta y avisos de subasta hasta cobros inesperados y dificultades para recuperar pertenencias familiares.",
      socialDescription: "Clientes y familias cuentan cómo afrontaron aumentos de renta, subastas y cobros inesperados en Extra Space Storage y cómo intentaron recuperar sus pertenencias.",
    },
  },
];

export function pagePath(page, lang) {
  const prefix = lang === 'en' ? '/' : '/' + lang + '/';
  return prefix + (page.slug === 'index' ? '' : page.slug + '.html');
}

export const editions = LANGS.flatMap(lang => PAGES.map(page => {
  const pathname = pagePath(page, lang);
  const file = pathname.slice(1) + (pathname.endsWith('/') ? 'index.html' : '');
  return { page, lang, file, pathname, url: ORIGIN + pathname };
}));

export const lastUpdated = PAGES.map(page => page.modified).sort().at(-1);
