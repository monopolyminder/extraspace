import { readFileSync } from 'node:fs';

export const ORIGIN = 'https://' + readFileSync('src/CNAME', 'utf8').trim();
export const LANGS = ['en', 'es'];

// Each page has an English source at the root and a Spanish source in es/.
// Indexable pages enter the sitemap. Only pages with llms metadata enter the
// curated page lists and English full-text export.
export const PAGES = [
  {
    slug: 'index', modified: '2026-12-28', indexable: true,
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
    slug: 'how-it-works', modified: '2026-12-28', indexable: true,
    priority: { en: 0.8, es: 0.7 },
    llms: {
      en: 'How It Works', es: 'Cómo Funciona',
      summary: "A renter’s guide to introductory rates, the cost of moving again, tenant reinsurance and rent increases. It also covers third-party management, acquisitions and Extra Space’s response to New York City’s allegations.",
    },
    en: {
      title: "How It Works — The Cost of Moving Twice | ExtraSpaceScam.com",
      description: "What happens when Extra Space Storage raises your rent? Compare the cost of moving with the savings, and see what the company tells investors about pricing.",
      socialTitle: "What Would It Cost to Move Twice?",
      socialDescription: "See how Extra Space Storage sets prices and how long it would take for a cheaper unit to cover your moving costs.",
    },
    es: {
      title: "Cómo funciona — Lo que cuesta otra mudanza | ExtraSpaceScam.com",
      description: "¿Qué pasa cuando Extra Space Storage sube la renta? Compare lo que cuesta mudarse con el ahorro y lea cómo explica la empresa sus precios a los inversionistas.",
      socialTitle: "¿Cuánto le costaría volver a mudarse?",
      socialDescription: "Vea cómo fija sus precios Extra Space Storage y calcule cuánto tardaría en recuperar el costo de mudarse a una bodega más barata.",
    },
  },
  {
    slug: 'about', modified: '2026-12-27', indexable: true,
    priority: { en: 0.6, es: 0.5 },
    llms: {
      en: 'About', es: 'Acerca de',
      summary: "The founder’s account of rent increases in two states, how the site is funded and edited, and how to share a story.",
    },
    en: {
      title: "About | ExtraSpaceScam.com",
      description: "An Extra Space Storage customer explains how two rent increase postcards led to this independent, self-funded site and how other renters can share their stories.",
      socialTitle: "I got the postcard, too. | ExtraSpaceScam.com",
      socialDescription: "I rented from Extra Space Storage in two states. In both places, a rent increase arrived exactly 90 days after I moved in.",
    },
    es: {
      title: "Acerca de | ExtraSpaceScam.com",
      description: "Un cliente de Extra Space Storage cuenta cómo dos avisos de aumento de renta lo llevaron a crear este sitio independiente y cómo puede compartir su historia.",
      socialTitle: "Yo también recibí la postal. | ExtraSpaceScam.com",
      socialDescription: "Renté bodegas de Extra Space Storage en dos estados. En ambos casos, el aviso de aumento llegó exactamente 90 días después de la mudanza.",
    },
  },
  {
    slug: 'sources', modified: '2026-12-28', indexable: true,
    priority: { en: 0.5, es: 0.4 },
    llms: {
      en: 'Sources & Standards', es: 'Fuentes',
      summary: "A topic index of court records, company disclosures, reporting and renter complaints, with editorial standards and a contact for corrections.",
    },
    en: {
      title: "Sources & Standards | ExtraSpaceScam.com",
      description: "Find the records behind Extra Space Storage rent increases, lawsuits and acquisitions. Read how the site uses sources and report an error.",
      socialDescription: "Read the NYC complaint, court records, Extra Space Storage’s SEC filings and earnings call transcripts.",
    },
    es: {
      title: "Fuentes y Estándares | ExtraSpaceScam.com",
      description: "Consulte documentos sobre aumentos de renta, demandas y adquisiciones de Extra Space Storage. Vea cómo se usan las fuentes y cómo señalar un error.",
      socialDescription: "Consulte la demanda de la Ciudad de Nueva York, los expedientes judiciales, los informes de Extra Space Storage ante la SEC y las transcripciones de sus llamadas de resultados.",
    },
  },
  {
    slug: 'privacy', modified: '2026-12-27', indexable: true,
    priority: { en: 0.3, es: 0.3 },
    changefreq: 'yearly',
    en: {
      title: "Privacy | ExtraSpaceScam.com",
      description: "What happens when you visit ExtraSpaceScam.com, draft a complaint or send an email, and how to ask for a message to be deleted.",
      socialDescription: "How the complaint guide and email work, and how to request deletion of a message.",
    },
    es: {
      title: "Privacidad | ExtraSpaceScam.com",
      description: "Qué pasa con sus datos cuando visita ExtraSpaceScam.com, prepara una queja o envía un correo y cómo pedir que se elimine un mensaje.",
      socialDescription: "Cómo se manejan los borradores y los correos, y cómo pedir que se elimine un mensaje.",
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
