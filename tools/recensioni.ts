#!/usr/bin/env tsx
/**
 * Costruisce recensioni.json dalle risposte dei portali lette in QUESTA sessione (registro di Claude):
 * i numeri non vengono mai ricopiati a mano.
 *
 * Uso: npx tsx tools/recensioni.ts --registro --da <ISO> > recensioni.json
 *
 * Chiamate riconosciute (Firecrawl):
 *  - alexandria_library_read booking-com hotels/hotel     → punteggio e numero recensioni Booking
 *  - alexandria_library_read booking-com hotels/reviews   (sort NEWEST_FIRST) → media ultimi 30 giorni
 *  - alexandria_library_read firecrawl-maps businesses/search  → punteggio e numero recensioni Google
 *  - alexandria_library_read firecrawl-maps businesses/reviews (sort newest)  → media ultimi 30 giorni
 *  - firecrawl_scrape pagina Tripadvisor / Expedia / Trip.com della casa → punteggio e numero
 * La media 30 giorni è "complete" solo se le pagine lette arrivano oltre i 30 giorni (o finiscono).
 * Una fonte non letta oggi resta col dato precedente e la sua data: il build la scarta dopo 21 giorni.
 * Nessun dato ospite: si tengono solo punteggi, date e conteggi.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { REVIEW_SOURCES, SOURCE_SCALE, type ReviewSource } from "../review-sources.js";
import type { ReviewEntry, ReviewsFile } from "../reviews.js";

type Json = Record<string, unknown>;
const isRec = (v: unknown): v is Json => v !== null && typeof v === "object" && !Array.isArray(v);
const SAVED = /saved to:?\s+(\/\S+?\.(?:txt|json))(?=[.,;)\s]|$)/i;
const DAY_MS = 86_400_000;

/** Testo o blocchi di contenuto → oggetto JSON (apre i file salvati dal sistema). */
function asJson(v: unknown, depth = 0): Json | null {
  if (depth > 4) return null;
  if (typeof v === "string") {
    const t = v.trim();
    if (t.startsWith("{")) { try { return asJson(JSON.parse(t), depth + 1); } catch { /* sotto */ } }
    const saved = SAVED.exec(t);
    if (saved?.[1] && existsSync(saved[1])) return asJson(readFileSync(saved[1], "utf8"), depth + 1);
    const i = t.indexOf("{");
    if (i >= 0) { try { return asJson(JSON.parse(t.slice(i, t.lastIndexOf("}") + 1)), depth + 1); } catch { /* niente */ } }
    return null;
  }
  if (Array.isArray(v)) {
    for (const b of v) {
      const r = asJson(isRec(b) && typeof b.text === "string" ? b.text : "", depth + 1);
      if (r) return r;
    }
    return null;
  }
  if (isRec(v)) return v;
  return null;
}

function newestTranscript(): string | null {
  const found: { p: string; m: number }[] = [];
  const walk = (dir: string, depth: number): void => {
    let names: string[] = [];
    try { names = readdirSync(dir); } catch { return; }
    for (const n of names) {
      const p = join(dir, n);
      try {
        const st = statSync(p);
        if (st.isDirectory()) { if (depth < 5) walk(p, depth + 1); }
        else if (n.endsWith(".jsonl")) found.push({ p, m: st.mtimeMs });
      } catch { /* ignora */ }
    }
  };
  walk(join(homedir(), ".claude", "projects"), 0);
  found.sort((a, b) => b.m - a.m);
  return found[0]?.p ?? null;
}

interface AlexCall { provider: string; capability: string; options: Json; data: Json }
interface ScrapeResult { url: string; markdown: string; metadata: Json; at: string }

function readTranscript(since: string): { alex: AlexCall[]; scrapes: ScrapeResult[] } {
  const file = newestTranscript();
  if (!file) throw new Error("registro della sessione non trovato");
  const pending = new Map<string, { kind: "alex"; calls: Json[] } | { kind: "scrape"; url: string; at: string }>();
  const alex: AlexCall[] = [];
  const scrapes: ScrapeResult[] = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (!line.includes("tool_use") && !line.includes("tool_result")) continue;
    let o: Json;
    try { o = JSON.parse(line) as Json; } catch { continue; }
    const msg = o.message;
    if (!isRec(msg) || !Array.isArray(msg.content)) continue;
    const at = typeof o.timestamp === "string" ? o.timestamp : "";
    for (const b of msg.content as unknown[]) {
      if (!isRec(b)) continue;
      const name = String(b.name ?? "");
      if (b.type === "tool_use" && at >= since && isRec(b.input)) {
        if (/Firecrawl__alexandria_library_read$/.test(name) && Array.isArray(b.input.calls)) pending.set(String(b.id), { kind: "alex", calls: b.input.calls as Json[] });
        else if (/Firecrawl__firecrawl_scrape$/.test(name) && typeof b.input.url === "string") pending.set(String(b.id), { kind: "scrape", url: b.input.url, at });
      } else if (b.type === "tool_result" && b.is_error !== true) {
        const p = pending.get(String(b.tool_use_id));
        if (!p) continue;
        const r = asJson(b.content);
        if (!r) continue;
        if (p.kind === "alex") {
          const res = isRec(r.data) && Array.isArray(r.data.alexandria) ? (r.data.alexandria as unknown[]) : [];
          res.forEach((x, i) => {
            if (isRec(x) && isRec(x.data) && !x.error) {
              const call = p.calls[i] ?? {};
              alex.push({ provider: String(x.provider), capability: String(x.capability), options: isRec(call.options) ? call.options : {}, data: x.data });
            }
          });
        } else if (typeof r.markdown === "string") {
          scrapes.push({ url: p.url, markdown: r.markdown, metadata: isRec(r.metadata) ? r.metadata : {}, at: p.at });
        }
      }
    }
  }
  console.error(`registro: ${alex.length} risposte strutturate, ${scrapes.length} pagine lette`);
  return { alex, scrapes };
}

const slugBy = <K extends keyof (typeof REVIEW_SOURCES)[string]>(src: K, test: (ids: (typeof REVIEW_SOURCES)[string][K]) => boolean): string | null =>
  Object.entries(REVIEW_SOURCES).find(([, ids]) => test(ids[src]))?.[0] ?? null;

const round = (v: number, d = 2): number => Math.round(v * 10 ** d) / 10 ** d;

function last30(items: { t: number; score: number }[], observedMs: number, exhausted: boolean): ReviewEntry["last30"] {
  if (items.length === 0) return null;
  const cut = observedMs - 30 * DAY_MS;
  const inWin = items.filter((x) => x.t >= cut);
  const complete = exhausted || items.some((x) => x.t < cut);
  return { avg: inWin.length ? round(inWin.reduce((s, x) => s + x.score, 0) / inWin.length) : 0, n: inWin.length, complete };
}

function num(s: string | undefined): number { return s ? Number(s.replace(/[.,](?=\d{3}\b)/g, "").replace(",", ".")) : NaN; }

/** Pagine dei portali senza fornitore strutturato: solo punteggio e numero. */
function parseScrape(s: ScrapeResult): { source: ReviewSource; slug: string; score: number; count: number } | null {
  const md = s.markdown;
  let m: RegExpExecArray | null;
  if (/tripadvisor\./.test(s.url)) {
    const slug = slugBy("tripadvisor", (x) => s.url.includes(`-${x.id}-`));
    m = /(\d(?:\.\d)?) of 5 bubbles\s*\n+\s*\[?\(?([\d,]+) reviews/.exec(md);
    return slug && m ? { source: "tripadvisor", slug, score: num(m[1]), count: num(m[2]) } : null;
  }
  if (/expedia\./.test(s.url)) {
    const slug = slugBy("expedia", (x) => s.url.includes(`.${x.id}.`));
    m = /(\d{1,2}(?:\.\d)?) out of 10/.exec(md);
    // Il totale è nei metadati della pagina; il testo contiene anche gli "(N reviews)" di altre strutture.
    const meta = Number(String(s.metadata["reviewCount"] ?? "").replace(/[^\d]/g, ""));
    const c = /out of ([\d,]+) reviews/.exec(md);
    const count = Number.isFinite(meta) && meta > 0 ? meta : c ? num(c[1]) : NaN;
    return slug && m && Number.isFinite(count) ? { source: "expedia", slug, score: num(m[1]), count } : null;
  }
  if (/trip\.com/.test(s.url)) {
    const slug = slugBy("tripcom", (x) => s.url.includes(`hotel-detail-${x.id}/`));
    // Trip.com mostra il punteggio /10 come "9.2" o, nel testo estratto, "92" seguito dal giudizio
    m = /\n(\d{1,2}(?:\.\d)?)\n+\s*[A-Z][A-Za-z ]{1,20}\s*\n+\s*All ([\d,]+) reviews/.exec(md);
    if (!slug || !m) return null;
    let score = num(m[1]);
    if (!m[1]!.includes(".") && score > 10) score = score / 10;
    return { source: "tripcom", slug, score, count: num(m[2]) };
  }
  return null;
}

function main(): void {
  const args = process.argv.slice(2);
  const i = args.indexOf("--da");
  const since = i >= 0 ? args[i + 1] ?? "" : "";
  if (!args.includes("--registro")) throw new Error("uso: --registro [--da ISO]");
  const { alex, scrapes } = readTranscript(since);

  const fresh = new Map<string, ReviewEntry>();
  const key = (slug: string, src: ReviewSource): string => `${slug}|${src}`;
  const put = (e: ReviewEntry): void => {
    const ok = e.score > 0 && e.score <= SOURCE_SCALE[e.source] && Number.isInteger(e.count) && e.count > 0;
    if (!ok) { console.error(`scartato valore fuori scala: ${e.slug}/${e.source} ${e.score}/${e.count}`); return; }
    const prev = fresh.get(key(e.slug, e.source));
    fresh.set(key(e.slug, e.source), { ...e, last30: e.last30 ?? prev?.last30 ?? null });
  };

  // recensioni singole (per la media 30 giorni), raggruppate per casa
  // le recensioni sono indicizzate per id: la stessa recensione letta due volte conta una volta sola
  type Bag = { items: Map<string, { t: number; score: number }>; obs: number; exhausted: boolean };
  const bookingRev = new Map<string, Bag>();
  const googleRev = new Map<string, Bag>();

  for (const c of alex) {
    const d = c.data;
    if (c.provider === "booking-com" && c.capability === "hotels/hotel") {
      const slug = slugBy("booking", (x) => x.hotelId === d.hotel_id);
      if (slug) put({ slug, source: "booking", url: REVIEW_SOURCES[slug]!.booking.url, score: Number(d.review_score), scale: 10, count: Number(d.review_count), last30: null, observedAt: new Date(Number(d.observed_at_ms)).toISOString() });
    } else if (c.provider === "booking-com" && c.capability === "hotels/reviews" && c.options.sort === "NEWEST_FIRST" && !c.options.text) {
      const slug = slugBy("booking", (x) => x.hotelId === d.hotel_id);
      if (!slug || !Array.isArray(d.reviews)) continue;
      const g = bookingRev.get(slug) ?? { items: new Map(), obs: 0, exhausted: false };
      g.obs = Math.max(g.obs, Number(d.observed_at_ms));
      for (const r of d.reviews as Json[]) g.items.set(String(r.review_id), { t: Number(r.reviewed_at_ms), score: Number(r.score) });
      if (d.next_skip === null) g.exhausted = true;
      bookingRev.set(slug, g);
    } else if (c.provider === "firecrawl-maps" && c.capability === "businesses/search" && Array.isArray(d.results)) {
      for (const r of d.results as Json[]) {
        const slug = slugBy("google", (x) => x.featureId === r.feature_id);
        if (slug) put({ slug, source: "google", url: REVIEW_SOURCES[slug]!.google.url, score: Number(r.rating), scale: 5, count: Number(r.review_count), last30: null, observedAt: new Date(Number(d.observed_at_ms)).toISOString() });
      }
    } else if (c.provider === "firecrawl-maps" && c.capability === "businesses/reviews" && String(c.options.sort ?? "newest").startsWith("newest")) {
      const slug = slugBy("google", (x) => x.featureId === c.options.feature_id);
      if (!slug || !Array.isArray(d.reviews)) continue;
      const g = googleRev.get(slug) ?? { items: new Map(), obs: 0, exhausted: false };
      g.obs = Math.max(g.obs, Number(d.observed_at_ms ?? Date.now()));
      for (const r of d.reviews as Json[]) g.items.set(String(r.review_id), { t: Number(r.published_at_ms), score: Number(r.rating) });
      if (d.has_more === false) g.exhausted = true;
      googleRev.set(slug, g);
    }
  }
  for (const [slug, g] of bookingRev) { const e = fresh.get(key(slug, "booking")); if (e) e.last30 = last30([...g.items.values()], g.obs, g.exhausted); }
  for (const [slug, g] of googleRev) { const e = fresh.get(key(slug, "google")); if (e) e.last30 = last30([...g.items.values()], g.obs, g.exhausted); }

  for (const s of scrapes) {
    const r = parseScrape(s);
    if (!r) { console.error(`pagina non riconosciuta o senza punteggio: ${s.url}`); continue; }
    const ids = REVIEW_SOURCES[r.slug]!;
    put({ slug: r.slug, source: r.source, url: ids[r.source].url, score: r.score, scale: SOURCE_SCALE[r.source], count: r.count, last30: null, observedAt: new Date(s.at).toISOString() });
  }

  // fusione col file precedente: le fonti non lette oggi restano con la loro data
  let prev: ReviewsFile = { generatedAt: "", entries: [] };
  try { prev = JSON.parse(readFileSync(new URL("../recensioni.json", import.meta.url), "utf8")) as ReviewsFile; } catch { /* primo giro */ }
  const merged = new Map<string, ReviewEntry>(prev.entries.map((e) => [key(e.slug, e.source), e]));
  for (const [k, e] of fresh) merged.set(k, e);

  const out: ReviewsFile = { generatedAt: new Date().toISOString(), entries: [...merged.values()].sort((a, b) => key(a.slug, a.source).localeCompare(key(b.slug, b.source))) };
  console.error(`RIEPILOGO: ${fresh.size} dati nuovi, ${out.entries.length} totali`);
  for (const e of out.entries) console.error(`  ${e.slug} ${e.source}: ${e.score}/${e.scale} su ${e.count}${e.last30 ? ` | 30gg ${e.last30.complete ? "" : "(incompleto) "}${e.last30.avg} su ${e.last30.n}` : ""} [${e.observedAt.slice(0, 10)}]`);
  process.stdout.write(JSON.stringify(out, null, 2) + "\n");
}

main();
