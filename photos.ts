/**
 * Foto ufficiali delle case, prese dal sito alpstay.eu (proprietà AlpStay), ridimensionate in
 * public/foto/ (WebP + JPEG). Ogni foto ha una descrizione nelle tre lingue: per le persone è la
 * didascalia, per le IA e i motori di ricerca è il testo alternativo (alt) e l'immagine nei dati strutturati.
 * Si descrive solo ciò che si vede: niente promesse.
 */
import type { Lang } from "./types.js";

type L = Extract<Lang, "it" | "de" | "en">;

export interface Photo {
  /** nome file senza estensione, in public/foto/ */
  file: string;
  width: number;
  height: number;
  alt: Record<L, string>;
}

export const HOME_HERO: Photo = {
  file: "valgardena-dolomiti", width: 1600, height: 757,
  alt: { it: "Le Dolomiti della Val Gardena in inverno", de: "Die Dolomiten im Grödnertal im Winter", en: "The Dolomites above Val Gardena in winter" },
};

export const PHOTOS: Record<string, { hero: Photo; gallery: Photo[] }> = {
  "smart-hotel-saslong": {
    hero: { file: "saslong-esterno", width: 1200, height: 800, alt: { it: "Alpstay - Smart Hotel Saslong - Dolomites a Santa Cristina Valgardena, facciata in legno d'inverno", de: "Alpstay - Smart Hotel Saslong - Dolomites in St. Christina, Holzfassade im Winter", en: "Alpstay - Smart Hotel Saslong - Dolomites in Santa Cristina, timber façade in winter" } },
    gallery: [
      { file: "saslong-checkin", width: 420, height: 410, alt: { it: "Alpstay - Smart Hotel Saslong - Dolomites: ingresso con chiosco self check-in 24 ore su 24", de: "Alpstay - Smart Hotel Saslong - Dolomites: Eingang mit Self-Check-in-Kiosk rund um die Uhr", en: "Alpstay - Smart Hotel Saslong - Dolomites: entrance with 24/7 self check-in kiosk" } },
      { file: "saslong-blue", width: 800, height: 533, alt: { it: "Alpstay - Smart Hotel Saslong - Dolomites: la sala del Blue Bistrot", de: "Alpstay - Smart Hotel Saslong - Dolomites: der Gastraum des Blue Bistrot", en: "Alpstay - Smart Hotel Saslong - Dolomites: the Blue Bistrot dining room" } },
      { file: "saslong-skiroom", width: 512, height: 342, alt: { it: "Alpstay - Smart Hotel Saslong - Dolomites: ingresso hotel e deposito sci", de: "Alpstay - Smart Hotel Saslong - Dolomites: Hoteleingang und Skiraum", en: "Alpstay - Smart Hotel Saslong - Dolomites: hotel entrance and ski room" } },
    ],
  },
  "chalet-hotel-hartmann": {
    hero: { file: "hartmann-esterno", width: 1200, height: 800, alt: { it: "Alpstay - Chalet Hotel Hartmann - Adults Only a Ortisei sotto la neve", de: "Alpstay - Chalet Hotel Hartmann - Adults Only in St. Ulrich im Schnee", en: "Alpstay - Chalet Hotel Hartmann - Adults Only in Ortisei under snow" } },
    gallery: [
      { file: "hartmann-camera", width: 800, height: 532, alt: { it: "Alpstay - Chalet Hotel Hartmann - Adults Only: camera doppia", de: "Alpstay - Chalet Hotel Hartmann - Adults Only: Doppelzimmer", en: "Alpstay - Chalet Hotel Hartmann - Adults Only: double room" } },
      { file: "hartmann-colazione", width: 800, height: 533, alt: { it: "Alpstay - Chalet Hotel Hartmann - Adults Only: sala colazione con buffet", de: "Alpstay - Chalet Hotel Hartmann - Adults Only: Frühstücksraum mit Buffet", en: "Alpstay - Chalet Hotel Hartmann - Adults Only: breakfast room with buffet" } },
      { file: "hartmann-estate", width: 800, height: 533, alt: { it: "Alpstay - Chalet Hotel Hartmann - Adults Only d'estate", de: "Alpstay - Chalet Hotel Hartmann - Adults Only im Sommer", en: "Alpstay - Chalet Hotel Hartmann - Adults Only in summer" } },
    ],
  },
  "hotel-acadia": {
    hero: { file: "acadia-esterno", width: 900, height: 600, alt: { it: "Alpstay - Hotel Acadia - Adults Only a Selva di Val Gardena con le Dolomiti sullo sfondo", de: "Alpstay - Hotel Acadia - Adults Only in Wolkenstein mit den Dolomiten im Hintergrund", en: "Alpstay - Hotel Acadia - Adults Only in Selva di Val Gardena with the Dolomites behind" } },
    gallery: [
      { file: "acadia-camera", width: 420, height: 410, alt: { it: "Alpstay - Hotel Acadia - Adults Only: camera", de: "Alpstay - Hotel Acadia - Adults Only: Zimmer", en: "Alpstay - Hotel Acadia - Adults Only: room" } },
      { file: "acadia-wellness", width: 420, height: 410, alt: { it: "Alpstay - Hotel Acadia - Adults Only: area wellness con sauna", de: "Alpstay - Hotel Acadia - Adults Only: Wellnessbereich mit Sauna", en: "Alpstay - Hotel Acadia - Adults Only: wellness area with sauna" } },
      { file: "acadia-inverno", width: 596, height: 397, alt: { it: "Alpstay - Hotel Acadia - Adults Only d'inverno, accanto alle piste di Selva", de: "Alpstay - Hotel Acadia - Adults Only im Winter, neben den Pisten von Wolkenstein", en: "Alpstay - Hotel Acadia - Adults Only in winter, next to the Selva slopes" } },
      { file: "acadia-colazione", width: 800, height: 533, alt: { it: "Alpstay - Hotel Acadia - Adults Only: buffet della colazione", de: "Alpstay - Hotel Acadia - Adults Only: Frühstücksbuffet", en: "Alpstay - Hotel Acadia - Adults Only: breakfast buffet" } },
    ],
  },
};

/** <picture> WebP con ripiego JPEG; caricamento differito tranne l'immagine principale. */
export function pictureHtml(base: string, p: Photo, lang: L, opts: { eager?: boolean; cls?: string } = {}): string {
  const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const load = opts.eager ? `fetchpriority="high"` : `loading="lazy"`;
  return `<picture${opts.cls ? ` class="${opts.cls}"` : ""}><source srcset="${base}/foto/${p.file}.webp" type="image/webp"><img src="${base}/foto/${p.file}.jpg" alt="${esc(p.alt[lang])}" width="${p.width}" height="${p.height}" ${load} decoding="async"></picture>`;
}

export function photoUrls(base: string, slug: string): string[] {
  const set = PHOTOS[slug];
  return set ? [set.hero, ...set.gallery].map((p) => `${base}/foto/${p.file}.jpg`) : [];
}
