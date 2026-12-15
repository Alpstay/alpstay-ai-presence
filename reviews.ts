/**
 * Recensioni pubbliche delle case AlpStay: punteggio, numero di recensioni, media degli ultimi 30 giorni.
 * Fonte: recensioni.json, scritto da tools/recensioni.ts leggendo le risposte dei portali (mai a mano).
 * Regole: si pubblica solo ciò che è nel file, con la data di rilevazione; dati più vecchi di
 * MAX_AGE_DAYS non si pubblicano; la media 30 giorni solo se calcolata su tutte le recensioni del periodo.
 * Niente schema.org aggregateRating: Google non accetta valutazioni pubblicate dall'azienda su sé stessa.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SOURCE_LABEL, SOURCE_SCALE, type ReviewSource } from "./review-sources.js";
import type { Facts, NewsItem } from "./types.js";

export interface Last30 {
  /** media delle recensioni pubblicate negli ultimi 30 giorni, nella scala della fonte */
  avg: number;
  /** quante recensioni nel periodo */
  n: number;
  /** true solo se la lista letta copre tutto il periodo */
  complete: boolean;
}

export interface ReviewEntry {
  slug: string;
  source: ReviewSource;
  url: string;
  score: number;
  scale: 5 | 10;
  count: number;
  last30: Last30 | null;
  /** ISO, quando il dato è stato letto dal portale */
  observedAt: string;
}

export interface ReviewsFile {
  generatedAt: string;
  entries: ReviewEntry[];
}

type Lang = "it" | "de" | "en";

const MAX_AGE_DAYS = 21;
const ORDER: readonly ReviewSource[] = ["booking", "google", "tripadvisor", "expedia", "tripcom"];

export async function loadReviews(root: string, today: Date): Promise<ReviewEntry[]> {
  let f: ReviewsFile;
  try {
    f = JSON.parse(await readFile(join(root, "recensioni.json"), "utf8")) as ReviewsFile;
  } catch {
    console.log("recensioni: recensioni.json assente → niente recensioni");
    return [];
  }
  const fresh = f.entries.filter((e) => {
    const age = (today.getTime() - Date.parse(e.observedAt)) / 86_400_000;
    const ok = age >= 0 && age <= MAX_AGE_DAYS && e.scale === SOURCE_SCALE[e.source] && e.score > 0 && e.score <= e.scale && e.count > 0;
    if (!ok) console.log(`recensioni: scarto ${e.slug}/${e.source} (rilevato ${e.observedAt.slice(0, 10)})`);
    return ok;
  });
  console.log(`recensioni: ${fresh.length} dati pubblicabili su ${f.entries.length}`);
  return fresh;
}

function num(v: number, lang: Lang, digits = 1): string {
  return v.toLocaleString(lang === "it" ? "it-IT" : lang === "de" ? "de-DE" : "en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function count(v: number, lang: Lang): string {
  return v.toLocaleString(lang === "it" ? "it-IT" : lang === "de" ? "de-DE" : "en-GB");
}

const T = {
  reviews: { it: "recensioni", de: "Bewertungen", en: "reviews" },
  last30: { it: "ultimi 30 giorni", de: "letzte 30 Tage", en: "last 30 days" },
  none30: { it: "nessuna recensione negli ultimi 30 giorni", de: "keine Bewertung in den letzten 30 Tagen", en: "no reviews in the last 30 days" },
  observed: { it: "rilevato il", de: "erhoben am", en: "checked on" },
} as const;

function sourceLabel(s: ReviewSource, lang: Lang): string {
  if (s === "expedia") return lang === "it" ? "Expedia (anche Hotels.com)" : lang === "de" ? "Expedia (auch Hotels.com)" : "Expedia (also Hotels.com)";
  return SOURCE_LABEL[s];
}

/** Una riga per fonte: "Booking.com 9,4/10 su 676 recensioni (ultimi 30 giorni: 9,7 su 7)". */
export function reviewLine(e: ReviewEntry, lang: Lang): string {
  let s = `${sourceLabel(e.source, lang)} ${num(e.score, lang)}/${e.scale} ${lang === "it" ? "su" : lang === "de" ? "aus" : "from"} ${count(e.count, lang)} ${T.reviews[lang]}`;
  if (e.last30?.complete) {
    s += e.last30.n > 0
      ? ` (${T.last30[lang]}: ${num(e.last30.avg, lang)} ${lang === "it" ? "su" : lang === "de" ? "aus" : "from"} ${e.last30.n})`
      : ` (${T.none30[lang]})`;
  }
  return s;
}

function byHotel(entries: ReviewEntry[]): Map<string, ReviewEntry[]> {
  const m = new Map<string, ReviewEntry[]>();
  for (const e of entries) m.set(e.slug, [...(m.get(e.slug) ?? []), e]);
  for (const list of m.values()) list.sort((a, b) => ORDER.indexOf(a.source) - ORDER.indexOf(b.source));
  return m;
}

/** Aggiornamenti: uno per casa, con tutte le fonti disponibili e la data di rilevazione più vecchia. */
export function reviewUpdates(entries: ReviewEntry[], facts: Facts, lang: Lang = "it"): NewsItem[] {
  const out: NewsItem[] = [];
  for (const [slug, list] of byHotel(entries)) {
    const p = facts.properties.find((x) => x.slug === slug);
    if (!p || list.length === 0) continue;
    const oldest = list.map((e) => e.observedAt.slice(0, 10)).sort()[0]!;
    const title = lang === "it" ? `Recensioni ${p.name}: punteggi su ${list.length} portali`
      : lang === "de" ? `Bewertungen ${p.name}: Noten auf ${list.length} Portalen`
      : `${p.name} reviews: scores on ${list.length} platforms`;
    const intro = lang === "it" ? "Punteggi pubblici degli ospiti" : lang === "de" ? "Öffentliche Gästebewertungen" : "Public guest ratings";
    out.push({
      date: oldest,
      title,
      body: `${intro} (${T.observed[lang]} ${oldest}): ${list.map((e) => reviewLine(e, lang)).join(" · ")}.`,
      url: list[0]!.url,
    });
  }
  return out;
}

/** Righe per llms.txt: titolo di sezione + una riga per casa. */
export function reviewLlmsLines(entries: ReviewEntry[], facts: Facts, lang: Lang, heading = "##"): string[] {
  if (entries.length === 0) return [];
  const h = lang === "it" ? "Recensioni degli ospiti (dati pubblici dei portali)" : lang === "de" ? "Gästebewertungen (öffentliche Daten der Portale)" : "Guest reviews (public platform data)";
  const lines = ["", `${heading} ${h}`];
  for (const [slug, list] of byHotel(entries)) {
    const p = facts.properties.find((x) => x.slug === slug);
    if (!p) continue;
    const oldest = list.map((e) => e.observedAt.slice(0, 10)).sort()[0]!;
    lines.push(`- ${p.name} (${T.observed[lang]} ${oldest}): ${list.map((e) => `[${reviewLine(e, lang)}](${e.url})`).join("; ")}`);
  }
  return lines;
}
