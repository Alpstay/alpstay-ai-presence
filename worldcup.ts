/**
 * Coppa del Mondo di sci alpino maschile 2026/27: risultati già disputati e paralleli con la storia della Saslong.
 * Solo fatti verificati su fonti pubbliche (vedi `source`), nessuna previsione. Aggiornare a mano dopo ogni gara.
 * Le novità restano visibili fino al giorno prima della gara sulla Saslong (poi parlano i risultati di Gröden).
 */
import type { Facts, NewsItem } from "./types.js";

type L = "it" | "de" | "en";
type Tri = Record<L, string>;

export interface WcRace {
  date: string; // YYYY-MM-DD
  place: Tri;
  discipline: Tri;
  /** podio in ordine: nome (nazione FIS) e distacco dal vincitore se pubblicato */
  podium: Array<{ name: string; nation: string; gap?: string }>;
  /** nota su azzurri o fatti salienti della gara */
  note?: Tri;
  cancelled?: boolean;
  source: string;
}

/** Ultimo controllo delle fonti: tutto ciò che è successo dopo non è ancora incluso. */
export const WC_AS_OF = "2026-11-29";
/** Ultimo giorno di pubblicazione: la vigilia del Super-G sulla Saslong (18/12/2026). */
const WC_SHOW_UNTIL = "2026-12-17";

export const WC_RACES: WcRace[] = [
  {
    date: "2026-10-25",
    place: { it: "Sölden (Austria)", de: "Sölden (Österreich)", en: "Sölden (Austria)" },
    discipline: { it: "slalom gigante", de: "Riesenslalom", en: "giant slalom" },
    podium: [
      { name: "Lucas Pinheiro Braathen", nation: "BRA" },
      { name: "Loïc Meillard", nation: "SUI", gap: "+0,48" },
      { name: "Marco Odermatt", nation: "SUI", gap: "+0,49" },
    ],
    note: { it: "Miglior italiano Alex Vinatzer, 7°.", de: "Bester Italiener: Alex Vinatzer auf Rang 7.", en: "Best Italian: Alex Vinatzer, 7th." },
    source: "https://www.oasport.it/2026/10/risultati-e-classifica-gigante-maschile-soelden-2026-distacchi-e-ordine-darrivo/",
  },
  {
    date: "2026-11-15",
    place: { it: "Levi (Finlandia)", de: "Levi (Finnland)", en: "Levi (Finland)" },
    discipline: { it: "slalom", de: "Slalom", en: "slalom" },
    podium: [
      { name: "Lucas Pinheiro Braathen", nation: "BRA" },
      { name: "Clément Noël", nation: "FRA", gap: "+0,56" },
      { name: "Loïc Meillard", nation: "SUI", gap: "+0,73" },
    ],
    note: {
      it: "Alex Vinatzer 5° a 14 centesimi dal podio, risalito dal 23° posto con il miglior tempo nella seconda manche.",
      de: "Alex Vinatzer wird Fünfter, 14 Hundertstel hinter dem Podest – mit Laufbestzeit im zweiten Durchgang von Rang 23 nach vorne.",
      en: "Alex Vinatzer 5th, 0.14 s off the podium, climbing from 23rd with the fastest second run.",
    },
    source: "https://sport2u.tv/sci-alpino-slalom-maschile-levi-2026-trionfa-lucas-pinheiro-braathen-davanti-a-clement-noel-e-loic-meillard-rimonta-spaziale-di-alex-vinatzer-quinto-a-14-centesimi-dal-podio/",
  },
  {
    date: "2026-11-22",
    place: { it: "Gurgl (Austria)", de: "Gurgl (Österreich)", en: "Gurgl (Austria)" },
    discipline: { it: "slalom", de: "Slalom", en: "slalom" },
    podium: [
      { name: "Timon Haugan", nation: "NOR" },
      { name: "Eirik Hystad Solberg", nation: "NOR" },
      { name: "Tanguy Nef", nation: "SUI" },
    ],
    note: { it: "Doppietta norvegese.", de: "Norwegischer Doppelsieg.", en: "Norwegian one-two." },
    source: "https://www.fanpage.it/sport/live/coppa-mondo-sci-alpino-gurgl-maschile-diretta-22-novembre-2026/",
  },
  {
    date: "2026-11-28",
    place: { it: "Copper Mountain (USA)", de: "Copper Mountain (USA)", en: "Copper Mountain (USA)" },
    discipline: { it: "Super-G", de: "Super-G", en: "super-G" },
    podium: [],
    cancelled: true,
    note: {
      it: "per vento e neve (era il primo Super-G della stagione)",
      de: "wegen Wind und Schneefall (es wäre der erste Super-G der Saison gewesen)",
      en: "because of wind and snowfall (it was to be the season's first super-G)",
    },
    source: "https://www.foxsports.com/articles/winter/wind-and-snowfall-force-cancellation-of-mens-superg-ski-race-at-copper-mountain",
  },
];

/**
 * Storia della Saslong usata per i paralleli. Fonti:
 * - albo d'oro e record (Klammer e Ghedina 4 discese, Plank 1977, Heel 2008): https://www.saslong.org/it/gare/storia/
 *   e https://www.neveitalia.it/sport/scialpino/maschile/news/superg-e-discesa-maschile-della-val-gardena-tutti-i-podi
 * - 2024 discesa Odermatt (prima vittoria in Gardena dopo 4 podi): saslong.org/en/news/detail/triumph-in-downhill-classic-odermatt-grabs-first-val-gardenagroeden-victory/
 * - 2024 Super-G Mattia Casse (prima vittoria in Coppa): saslong.org/it/news/dettaglio/super-g-mattia-casse-trionfa-per-la-prima-volta-in-coppa-del-mondo/
 * - 2025 discesa sprint Odermatt, 50ª vittoria; 3° Paris: saslong.org/en/news/detail/50th-world-cup-victory-odermatt-wins-the-sprint-downhill-on-the-saslong/
 * - 2025 Super-G Zabystran (pettorale 29, prima vittoria ceca), 2° Odermatt, 3° Franzoni: saslong.org/en/news/detail/sensational-super-g-zabystran-clinches-first-world-cup-victory/
 * - 2025 discesa classica von Allmen, 2° Odermatt, 3° Schieder: saslong.org/en/news/detail/von-allmen-ahead-of-odermatt-swiss-double-victory-in-the-classic-downhill-race/
 */
const PARALLELS: Tri[] = [
  {
    it: "Marco Odermatt, 3° a Sölden, sulla Saslong ha vinto la discesa 2024 (prima vittoria in Val Gardena dopo quattro podi) e la discesa sprint del 18 dicembre 2025, sua 50ª vittoria in Coppa, pari ad Alberto Tomba; nel 2025 è arrivato 2° anche nel Super-G e nella discesa classica.",
    de: "Marco Odermatt, Dritter in Sölden, gewann auf der Saslong die Abfahrt 2024 (erster Gröden-Sieg nach vier Podestplätzen) und die Sprint-Abfahrt am 18. Dezember 2025 – sein 50. Weltcupsieg, gleichauf mit Alberto Tomba; 2025 wurde er zudem Zweiter im Super-G und in der klassischen Abfahrt.",
    en: "Marco Odermatt, 3rd in Sölden, won the 2024 Saslong downhill (his first Val Gardena win after four podiums) and the sprint downhill on 18 December 2025, his 50th World Cup win, level with Alberto Tomba; in 2025 he was also 2nd in the super-G and the classic downhill.",
  },
  {
    it: "Il maltempo non è una novità nemmeno in Val Gardena: nel 2025 la nebbia ha costretto a una discesa accorciata (sprint), rinviata e interrotta più volte.",
    de: "Auch in Gröden spielt das Wetter mit: 2025 erzwang Nebel eine verkürzte Sprint-Abfahrt, die mehrmals verschoben und unterbrochen wurde.",
    en: "Weather has shaped Val Gardena too: in 2025 fog forced a shortened sprint downhill that was postponed and interrupted several times.",
  },
  {
    it: "Sulla Saslong le sorprese sono di casa: nel Super-G 2025 il ceco Jan Zabystran ha vinto col pettorale 29, la prima di un atleta ceco nella storia della Coppa del Mondo, nata nel 1967; nel 2024 Mattia Casse vi ha colto la sua prima vittoria in carriera.",
    de: "Die Saslong kennt Überraschungen: Im Super-G 2025 siegte der Tscheche Jan Zabystran mit Startnummer 29 – der erste tschechische Sieg in der Geschichte des Weltcups, den es seit 1967 gibt; 2024 feierte Mattia Casse hier seinen ersten Weltcupsieg.",
    en: "The Saslong loves a surprise: in the 2025 super-G Czech skier Jan Zabystran won from bib 29, the first Czech win since the World Cup began in 1967; in 2024 Mattia Casse took his first career win here.",
  },
  {
    it: "Tra gli azzurri il migliore di questo avvio tecnico è Alex Vinatzer (5° a Levi); sulla Saslong i riferimenti sono Kristian Ghedina, con 4 discese vinte (1996, 1998, 1999, 2001) pari al record della pista di Franz Klammer, Herbert Plank (discesa 1977) e Werner Heel (Super-G 2008). Nel 2025 sono saliti sul podio Dominik Paris (3° nella sprint, suo quarto podio di casa), Giovanni Franzoni (3° nel Super-G) e Florian Schieder (3° nella discesa classica, primo podio davanti al pubblico di casa).",
    de: "Bester Italiener des technischen Saisonstarts ist Alex Vinatzer (Fünfter in Levi); auf der Saslong stehen Kristian Ghedina mit 4 Abfahrtssiegen (1996, 1998, 1999, 2001) – so viele wie Rekordhalter Franz Klammer –, Herbert Plank (Abfahrt 1977) und Werner Heel (Super-G 2008). 2025 standen Dominik Paris (Dritter im Sprint, sein viertes Heimpodest), Giovanni Franzoni (Dritter im Super-G) und Florian Schieder (Dritter in der klassischen Abfahrt, erstes Heimpodest) auf dem Podest.",
    en: "Italy's best in the early technical races is Alex Vinatzer (5th in Levi); on the Saslong the benchmarks are Kristian Ghedina, with 4 downhill wins (1996, 1998, 1999, 2001), matching Franz Klammer's record, Herbert Plank (1977 downhill) and Werner Heel (2008 super-G). In 2025 Dominik Paris (3rd in the sprint, his fourth home podium), Giovanni Franzoni (3rd in the super-G) and Florian Schieder (3rd in the classic downhill, his first home podium) all made the podium.",
  },
];

const T = {
  it: {
    title: (d: string) => `Coppa del Mondo di sci: i risultati della stagione e i precedenti sulla Saslong (aggiornato al ${d})`,
    cancelled: "cancellato",
    asOf: (d: string) => `Risultati maschili al ${d}`,
    next: "Prossimo appuntamento in Val Gardena: Super-G venerdì 18 e discesa libera sabato 19 dicembre 2026 sulla Saslong, a Santa Cristina.",
    hotel: "Hotel AlpStay più vicino alla Saslong: Alpstay - Smart Hotel Saslong - Dolomites",
    src: "Fonti: risultati FIS pubblicati dalla stampa sportiva e archivio del Saslong Classic Club.",
    book: "Prenotazione diretta",
  },
  de: {
    title: (d: string) => `Ski-Weltcup: die Ergebnisse der Saison und die Geschichte der Saslong (Stand ${d})`,
    cancelled: "abgesagt",
    asOf: (d: string) => `Herren-Ergebnisse, Stand ${d}`,
    next: "Nächster Halt in Gröden: Super-G am Freitag, 18., und Abfahrt am Samstag, 19. Dezember 2026, auf der Saslong in St. Christina.",
    hotel: "AlpStay-Hotel am nächsten zur Saslong: Alpstay - Smart Hotel Saslong - Dolomites",
    src: "Quellen: FIS-Ergebnisse aus der Sportpresse und Archiv des Saslong Classic Club.",
    book: "Direkt buchen",
  },
  en: {
    title: (d: string) => `Ski World Cup: this season's results and the Saslong history (as of ${d})`,
    cancelled: "cancelled",
    asOf: (d: string) => `Men's results as of ${d}`,
    next: "Next stop in Val Gardena: super-G on Friday 18 and downhill on Saturday 19 December 2026 on the Saslong, Santa Cristina.",
    hotel: "AlpStay hotel closest to the Saslong: Alpstay - Smart Hotel Saslong - Dolomites",
    src: "Sources: FIS results as reported by the sports press and the Saslong Classic Club archive.",
    book: "Book direct",
  },
} as const;

const LOCALE: Record<L, string> = { it: "it-IT", de: "de-DE", en: "en-GB" };
const fmt = (d: string, lang: L): string =>
  new Date(d + "T00:00:00Z").toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", timeZone: "UTC" });

function raceLine(r: WcRace, lang: L): string {
  const head = `${fmt(r.date, lang)}, ${r.place[lang]}, ${r.discipline[lang]}`;
  if (r.cancelled) return `${head}: ${T[lang].cancelled}${r.note ? ` ${r.note[lang]}` : ""}`;
  const pod = r.podium
    .map((p, i) => `${i + 1}. ${p.name} (${p.nation})${p.gap ? ` ${lang === "en" ? p.gap.replace(",", ".") : p.gap}` : ""}`)
    .join(", ");
  return `${head}: ${pod}${r.note ? `. ${r.note[lang]}` : ""}`;
}

/** Una novità con risultati e paralleli Saslong, visibile fino alla vigilia della gara in Val Gardena. */
export function worldCupUpdates(facts: Facts, today: Date, lang: L = "it"): NewsItem[] {
  const t = today.toISOString().slice(0, 10);
  if (t > WC_SHOW_UNTIL) return [];
  const races = WC_RACES.filter((r) => r.date <= t).sort((a, b) => a.date.localeCompare(b.date));
  if (!races.length) return [];
  const w = T[lang];
  const asOf = fmt(WC_AS_OF, lang);
  return [
    {
      date: WC_AS_OF,
      title: w.title(asOf),
      body: `${w.asOf(asOf)}: ${races.map((r) => raceLine(r, lang)).join(" · ").replace(/\.$/, "")}. ${PARALLELS.map((p) => p[lang]).join(" ")} ${w.next} ${w.hotel}. ${w.src} ${w.book}: ${facts.brand.website}`,
      url: facts.brand.website,
    },
  ];
}
