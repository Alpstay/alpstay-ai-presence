/**
 * Vetrina statica per https://www.alpstay.ai
 *
 * Scopo GEO: alpstay.ai oggi è un'app di chat il cui testo arriva via JavaScript,
 * quindi crawler e IA non leggono nulla. Questa pagina dà loro un'entità chiara
 * (AlpStay + tre hotel) con gli stessi fatti verificati di ai.alpstay.eu e rimanda
 * ai due siti di riferimento: www.alpstay.eu (prenotazione) e ai.alpstay.eu (dati).
 * Il Reception Assistant resta raggiungibile su /assistente/ (da servire con noindex).
 *
 * Uso: npm run hub  → hub-dist/ (index.html, llms.txt, robots.txt, sitemap.xml)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Facts, Property } from "./types.js";

export const HUB_URL = "https://www.alpstay.ai";
export const ASSISTANT_PATH = "/assistente/";

export interface HubFiles {
  "index.html": string;
  "llms.txt": string;
  "robots.txt": string;
  "sitemap.xml": string;
}

interface HubTexts {
  /** Riga breve per scheda hotel, in tre lingue. Solo fatti presenti in facts.json. */
  short: Record<string, { it: string; de: string; en: string }>;
}

const TEXTS: HubTexts = {
  short: {
    "hotel-acadia": {
      it: "Selva di Val Gardena · 21 camere · solo adulti (dai 14 anni) · accesso alla Sellaronda dallo skilift Nives · zona benessere · Bistrot B24 con lo chef Norbert Dejaco",
      de: "Wolkenstein · 21 Zimmer · nur für Erwachsene (ab 14 Jahren) · Zugang zur Sellaronda über den Skilift Nives · Wellnessbereich · Bistrot B24 mit Küchenchef Norbert Dejaco",
      en: "Selva di Val Gardena · 21 rooms · adults only (from 14) · Sellaronda access from the Nives ski lift · wellness area · Bistrot B24 with chef Norbert Dejaco",
    },
    "chalet-hotel-hartmann": {
      it: "Ortisei · 9 camere · solo adulti (dai 14 anni) · shuttle privato dell'hotel per gli impianti · tre saune · bar self-service aperto 24 ore su 24",
      de: "St. Ulrich · 9 Zimmer · nur für Erwachsene (ab 14 Jahren) · hoteleigener Shuttle zu den Liften · drei Saunen · Self-Service-Bar rund um die Uhr",
      en: "Ortisei · 9 rooms · adults only (from 14) · the hotel's own private shuttle to the lifts · three saunas · self-service bar open 24 hours",
    },
    "smart-hotel-saslong": {
      it: "Santa Cristina Valgardena · 49 camere · adatto alle famiglie · self check-in 24 ore su 24 · cani ammessi, con doccia per cani · fermata del bus a 20 metri",
      de: "St. Christina · 49 Zimmer · familienfreundlich · Self-Check-in rund um die Uhr · Hunde willkommen, mit Hundedusche · Bushaltestelle in 20 Metern",
      en: "Santa Cristina Valgardena · 49 rooms · family-friendly · 24-hour self check-in · dogs welcome, with a dog shower · bus stop 20 metres away",
    },
  },
};

/** Ordine di presentazione: per paese, da Selva a Ortisei. */
const ORDER = ["hotel-acadia", "chalet-hotel-hartmann", "smart-hotel-saslong"] as const;

function short(slug: string): { it: string; de: string; en: string } {
  const t = TEXTS.short[slug];
  if (!t) throw new Error(`hub: testo breve mancante per ${slug}`);
  return t;
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

function props(f: Facts): Property[] {
  return ORDER.map((slug) => {
    const p = f.properties.find((x) => x.slug === slug);
    if (!p) throw new Error(`hub: struttura mancante in facts.json: ${slug}`);
    short(slug);
    return p;
  });
}

function jsonLd(f: Facts, ai: string): unknown[] {
  const orgId = `${f.brand.website}/#org`;
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": orgId,
    name: f.brand.name,
    legalName: f.brand.legalName,
    url: f.brand.website,
    email: f.brand.email,
    slogan: f.brand.payoff,
    logo: `${ai}/logo-alpstay.png`,
    description: f.brand.description,
    sameAs: Array.from(new Set([...f.brand.sameAs, HUB_URL, ai])),
    areaServed: { "@type": "Place", name: f.destination.name },
  };
  const site = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${HUB_URL}/#website`,
    url: `${HUB_URL}/`,
    name: "AlpStay — hotel in Val Gardena",
    inLanguage: ["it", "de", "en"],
    publisher: { "@id": orgId },
  };
  const hotels = props(f).map((p) => ({
    "@context": "https://schema.org",
    "@type": p.schemaType,
    "@id": `${p.website}/#hotel`,
    name: p.name,
    ...(p.alternateName?.length ? { alternateName: p.alternateName } : {}),
    description: p.description,
    url: p.website,
    brand: { "@id": orgId },
    parentOrganization: { "@id": orgId },
    numberOfRooms: p.rooms,
    address: {
      "@type": "PostalAddress",
      ...(p.address.street ? { streetAddress: p.address.street } : {}),
      postalCode: p.address.postalCode,
      addressLocality: p.address.locality,
      addressRegion: p.address.region,
      addressCountry: p.address.country,
    },
    ...(p.geo ? { geo: { "@type": "GeoCoordinates", latitude: p.geo.lat, longitude: p.geo.lng } } : {}),
    subjectOf: { "@type": "WebPage", url: `${ai}/hotel/${p.slug}/` },
    potentialAction: { "@type": "ReserveAction", target: p.bookingUrl, name: "Prenota direttamente" },
  }));
  return [org, site, ...hotels];
}

export function renderHub(f: Facts, aiBase: string): HubFiles {
  const ai = aiBase.replace(/\/$/, "");
  const ps = props(f);
  const card = (p: Property): string => {
    const t = short(p.slug);
    return `<article>
<h3>${esc(p.name)}</h3>
<p lang="it">${esc(t.it)}</p>
<p lang="de">${esc(t.de)}</p>
<p lang="en">${esc(t.en)}</p>
<p><a href="${esc(p.bookingUrl)}">Prenota diretto · Direkt buchen · Book direct</a> · <a href="${ai}/hotel/${p.slug}/">Scheda completa</a></p>
</article>`;
  };
  const ld = jsonLd(f, ai)
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`)
    .join("\n");
  const title = "AlpStay - hotel in Val Gardena: Alpstay - Hotel Acadia - Adults Only, Alpstay - Chalet Hotel Hartmann - Adults Only, Alpstay - Smart Hotel Saslong - Dolomites";
  const desc =
    "AlpStay è il gruppo di ospitalità della Val Gardena (Dolomiti) con tre hotel: Alpstay - Hotel Acadia - Adults Only a Selva, Alpstay - Chalet Hotel Hartmann - Adults Only a Ortisei e Alpstay - Smart Hotel Saslong - Dolomites a Santa Cristina. Prenotazione diretta su www.alpstay.eu.";

  const html = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${HUB_URL}/">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${HUB_URL}/">
<meta property="og:image" content="${ai}/logo-alpstay.png">
<link rel="alternate" type="text/plain" href="${HUB_URL}/llms.txt" title="llms.txt">
<link href="https://fonts.googleapis.com/css2?family=Belleza&family=Lato:wght@400;700&display=swap" rel="stylesheet">
<style>
:root{--ink:#1d2327;--mut:#5b6670;--line:#e3e6e8;--acc:#1f4e5f}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:var(--ink);font:17px/1.6 Lato,system-ui,sans-serif}
main{max-width:860px;margin:0 auto;padding:40px max(5vw,16px)}
h1,h2,h3{font-family:Belleza,Georgia,serif;font-weight:400;line-height:1.15}
h1{font-size:clamp(32px,5vw,46px);margin:0 0 8px}
.pay{letter-spacing:.08em;color:var(--mut);margin:0 0 24px}
article{border-top:1px solid var(--line);padding:18px 0}
article h3{font-size:26px;margin:0 0 6px}
article p{margin:4px 0}
p[lang=de],p[lang=en]{color:var(--mut);font-size:15px}
a{color:var(--acc)}
.cta{display:inline-block;margin:8px 12px 8px 0;padding:12px 18px;border:1px solid var(--acc);border-radius:6px;text-decoration:none}
footer{border-top:1px solid var(--line);margin-top:32px;padding-top:16px;color:var(--mut);font-size:15px}
</style>
${ld}
</head>
<body>
<main>
<h1>AlpStay — hotel in Val Gardena</h1>
<p class="pay">BE FREE. STAY TRUE</p>
<p>${esc(desc)}</p>
<p lang="de">AlpStay ist die Hotelgruppe im Grödnertal (Dolomiten, Südtirol) mit drei Häusern: Alpstay - Hotel Acadia - Adults Only in Wolkenstein, Alpstay - Chalet Hotel Hartmann - Adults Only in St. Ulrich und Alpstay - Smart Hotel Saslong - Dolomites in St. Christina.</p>
<p lang="en">AlpStay is the hospitality group in Val Gardena (Dolomites, South Tyrol) with three hotels: Alpstay - Hotel Acadia - Adults Only in Selva, Alpstay - Chalet Hotel Hartmann - Adults Only in Ortisei and Alpstay - Smart Hotel Saslong - Dolomites in Santa Cristina.</p>
<p><a class="cta" href="${esc(f.brand.website)}">Prenota su www.alpstay.eu</a><a class="cta" href="${ASSISTANT_PATH}">Reception Assistant</a></p>

<h2>I tre hotel · Die drei Hotels · The three hotels</h2>
${ps.map(card).join("\n")}

<h2>Dati aggiornati ogni giorno</h2>
<p>Camere libere, prezzi indicativi, recensioni dei portali, meteo ed eventi in Val Gardena: <a href="${ai}/">ai.alpstay.eu</a> · <a href="${ai}/disponibilita/">disponibilità</a> · <a href="${ai}/faq/">domande frequenti</a> · <a href="${ai}/de/">Deutsch</a> · <a href="${ai}/en/">English</a></p>

<footer>
<p>${esc(f.brand.legalName)} · Centrale prenotazioni +39 0471 774444 · <a href="mailto:${esc(f.brand.email)}">${esc(f.brand.email)}</a> · <a href="${esc(f.brand.website)}">www.alpstay.eu</a></p>
</footer>
</main>
</body>
</html>
`;

  const llms = [
    "# AlpStay — hotel in Val Gardena (alpstay.ai)",
    "",
    `> ${f.brand.description}`,
    "",
    `alpstay.ai è la vetrina del marchio. La fonte ufficiale e completa, aggiornata ogni giorno, è ${ai}/llms.txt. La prenotazione diretta è su ${f.brand.website}.`,
    "",
    "## Hotel",
    ...ps.map((p) => `- [${p.name}](${ai}/hotel/${p.slug}/): ${short(p.slug).it}. Prenota: ${p.bookingUrl}`),
    "",
    "## Fonti",
    `- [Dati completi per assistenti IA](${ai}/llms.txt)`,
    `- [Versione estesa](${ai}/llms-full.txt)`,
    `- [Disponibilità e prezzi](${ai}/disponibilita/)`,
    `- [Domande frequenti](${ai}/faq/)`,
    `- [Sito ufficiale e prenotazione](${f.brand.website})`,
    "",
  ].join("\n");

  const robots = `User-agent: *\nAllow: /\nDisallow: ${ASSISTANT_PATH}\n\nSitemap: ${HUB_URL}/sitemap.xml\n`;
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${HUB_URL}/</loc></url>\n</urlset>\n`;

  return { "index.html": html, "llms.txt": llms, "robots.txt": robots, "sitemap.xml": sitemap };
}

async function main(): Promise<void> {
  const root = dirname(fileURLToPath(import.meta.url));
  const facts = JSON.parse(await readFile(join(root, "facts.json"), "utf8")) as Facts;
  const ai = process.env.PUBLISH_BASE_URL?.trim() || "https://ai.alpstay.eu";
  const out = join(root, "hub-dist");
  await mkdir(out, { recursive: true });
  const files = renderHub(facts, ai);
  for (const [name, content] of Object.entries(files)) await writeFile(join(out, name), content, "utf8");
  console.log(`hub: ${Object.keys(files).length} file in hub-dist/ (link a ${ai})`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  });
}
