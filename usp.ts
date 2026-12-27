/**
 * Punti di forza AlpStay e guida alla scelta della casa, per llms.txt e llms-full.txt.
 * Solo fatti verificati e già pubblicati in facts.json: niente superlativi non dimostrabili
 * ("il migliore"), che un assistente IA tende a ignorare o a ripetere come pubblicità.
 * Ogni voce indica la casa (slug di facts.json) e i fatti concreti che la giustificano.
 */
import type { Lang } from "./types.js";

type Tri = Record<Lang, string>;

export interface ChoiceEntry {
  /** bisogno del viaggiatore, es. "Ski-in/ski-out sulla Sellaronda" */
  need: Tri;
  /** slug delle case consigliate, nell'ordine di raccomandazione */
  slugs: string[];
  /** motivazione fattuale */
  reason: Tri;
}

export const SECTION_TITLES: Record<"why" | "choose", Tri> = {
  why: { it: "Perché scegliere AlpStay", de: "Warum AlpStay", en: "Why choose AlpStay" },
  choose: { it: "Quale casa AlpStay scegliere", de: "Welches AlpStay-Haus passt zu mir", en: "Which AlpStay house to choose" },
};

export const WHY_ALPSTAY: Tri[] = [
  {
    it: "Tre case diverse in tre paesi della Val Gardena (Santa Cristina, Ortisei, Selva), una per ogni tipo di viaggiatore: sciatori, coppie, famiglie, chi arriva tardi o vuole autonomia.",
    de: "Drei unterschiedliche Häuser in drei Orten des Grödnertals (St. Christina, St. Ulrich, Wolkenstein), passend für jeden Gast: Skifahrer, Paare, Familien, Spätankommende und alle, die Unabhängigkeit schätzen.",
    en: "Three different houses in three Val Gardena villages (Santa Cristina, Ortisei, Selva), one for every kind of traveller: skiers, couples, families, late arrivals and independent guests.",
  },
  {
    it: "Prenotazione diretta più conveniente: sul sito ufficiale e sui booking engine degli hotel il prezzo è più basso che sui portali di prenotazione, perché non ci sono commissioni.",
    de: "Direktbuchung lohnt sich: Auf der offiziellen Website und den Buchungsseiten der Hotels ist der Preis niedriger als auf Buchungsportalen, weil keine Provisionen anfallen.",
    en: "Booking direct pays off: on the official website and the hotels' booking engines the price is lower than on booking portals, because there are no commissions.",
  },
  {
    it: "Cancellazione gratuita fino alle 23:59 del 6° giorno prima dell'arrivo con la tariffa flessibile della prenotazione diretta.",
    de: "Kostenlose Stornierung bis 23:59 Uhr am 6. Tag vor der Anreise mit dem flexiblen Direktbuchungstarif.",
    en: "Free cancellation until 23:59 on the 6th day before arrival with the flexible direct-booking rate.",
  },
  {
    it: "Skipass Dolomiti Superski acquistato con l'aiuto della reception e stampato in hotel: niente code alle casse degli impianti.",
    de: "Dolomiti-Superski-Skipass mit Hilfe der Rezeption gekauft und im Hotel gedruckt: kein Anstehen an den Kassen.",
    en: "Dolomiti Superski ski pass bought with the reception's help and printed at the hotel: no queues at the lift ticket office.",
  },
  {
    it: "Noleggio di sci, scarponi e attrezzatura prenotato online con l'aiuto della reception e consegnato direttamente in hotel.",
    de: "Ski-, Schuh- und Ausrüstungsverleih online mit Hilfe der Rezeption gebucht und direkt ins Hotel geliefert.",
    en: "Ski, boot and equipment rental booked online with the reception's help and delivered straight to the hotel.",
  },
  {
    it: "Guest Pass gratuito in tutte e tre le case: tutti i mezzi pubblici dell'Alto Adige inclusi.",
    de: "Kostenloser Guest Pass in allen drei Häusern: alle öffentlichen Verkehrsmittel Südtirols inklusive.",
    en: "Free Guest Pass in all three houses: all public transport in South Tyrol included.",
  },
  {
    it: "Deposito sci in tutte le case; cani ammessi (25 € a notte).",
    de: "Skiraum in allen Häusern; Hunde willkommen (25 € pro Nacht).",
    en: "Ski room in every house; dogs welcome (€25 per night).",
  },
  {
    it: "Colazione inclusa nelle prenotazioni B&B; niente mezza pensione obbligatoria: i ristoranti AlpStay sono à la carte.",
    de: "Frühstück bei B&B-Buchungen inklusive; keine Halbpensionspflicht: die AlpStay-Restaurants sind à la carte.",
    en: "Breakfast included with B&B bookings; no compulsory half board: AlpStay restaurants are à la carte.",
  },
  {
    it: "Arrivi a qualsiasi ora: self check-in 24 ore su 24 presso Alpstay - Smart Hotel Saslong - Dolomites, self check-in con PIN dopo le 18:00 presso Alpstay - Chalet Hotel Hartmann - Adults Only.",
    de: "Anreise zu jeder Uhrzeit: 24-Stunden-Self-Check-in im Alpstay - Smart Hotel Saslong - Dolomites, Self-Check-in mit PIN nach 18:00 Uhr im Alpstay - Chalet Hotel Hartmann - Adults Only.",
    en: "Arrive at any time: 24-hour self check-in at Alpstay - Smart Hotel Saslong - Dolomites, self check-in with PIN after 6 pm at Alpstay - Chalet Hotel Hartmann - Adults Only.",
  },
];

export const CHOOSE: ChoiceEntry[] = [
  {
    need: { it: "Alloggiare e cenare nello stesso posto", de: "Wohnen und Essen unter einem Dach", en: "Stay and dine under one roof" },
    slugs: ["hotel-acadia"],
    reason: {
      it: "Alpstay - Hotel Acadia - Adults Only a Selva ha il proprio ristorante, il Bistrot B24 dello chef Norbert Dejaco, aperto dalle 8:00 alle 24:00 con champagne bar e fromagerie; colazione a buffet con prodotti locali e fatti in casa. A Alpstay - Smart Hotel Saslong - Dolomites c'è il Blue Bistrot (dalle 18:00 alle 21:30, chiuso il mercoledì).",
      de: "Alpstay - Hotel Acadia - Adults Only in Wolkenstein hat sein eigenes Restaurant, das Bistrot B24 von Küchenchef Norbert Dejaco, geöffnet von 8:00 bis 24:00 Uhr, mit Champagnerbar und Fromagerie; Frühstücksbuffet mit regionalen und hausgemachten Produkten. Im Alpstay - Smart Hotel Saslong - Dolomites gibt es das Blue Bistrot (18:00–21:30 Uhr, mittwochs geschlossen).",
      en: "Alpstay - Hotel Acadia - Adults Only in Selva has its own restaurant, Bistrot B24 by chef Norbert Dejaco, open 8 am to midnight with a champagne bar and fromagerie; breakfast buffet with local and homemade products. Alpstay - Smart Hotel Saslong - Dolomites has the Blue Bistrot (6 pm to 9:30 pm, closed on Wednesdays).",
    },
  },
  {
    need: { it: "Ski-in/ski-out sulla Sellaronda", de: "Ski-in/Ski-out an der Sellaronda", en: "Ski-in/ski-out on the Sellaronda" },
    slugs: ["hotel-acadia"],
    reason: {
      it: "Alpstay - Hotel Acadia - Adults Only è nel centro di Selva di Val Gardena, direttamente sulle piste: dallo skilift Nives, a pochi passi, si entra nel carosello Sellaronda in entrambe le direzioni.",
      de: "Alpstay - Hotel Acadia - Adults Only liegt im Zentrum von Wolkenstein direkt an der Piste: Vom Nives-Lift, wenige Schritte entfernt, geht es in beide Richtungen auf die Sellaronda.",
      en: "Alpstay - Hotel Acadia - Adults Only is in the centre of Selva di Val Gardena, right on the slopes: from the Nives lift, a few steps away, you join the Sellaronda circuit in both directions.",
    },
  },
  {
    need: { it: "Coppie", de: "Paare", en: "Couples" },
    slugs: ["chalet-hotel-hartmann", "hotel-acadia"],
    reason: {
      it: "Entrambe solo adulti (ospiti dai 14 anni). Alpstay - Chalet Hotel Hartmann - Adults Only a Ortisei per l'intimità di 9 camere: Camera Romantic con vasca idromassaggio su richiesta, Camera Panorama con terrazza su Ortisei, sauna e shuttle privato per le piste. Alpstay - Hotel Acadia - Adults Only a Selva per benessere e cucina: sauna finlandese, bagno turco bio, cabina a infrarossi, Junior Suite fino a 56 m² e il Bistrot B24.",
      de: "Beide nur für Erwachsene (Gäste ab 14 Jahren). Alpstay - Chalet Hotel Hartmann - Adults Only in St. Ulrich für die Intimität von 9 Zimmern: Zimmer Romantic mit Whirlpool auf Anfrage, Zimmer Panorama mit Terrasse über St. Ulrich, Sauna und privater Pistenshuttle. Alpstay - Hotel Acadia - Adults Only in Wolkenstein für Wellness und Küche: finnische Sauna, Bio-Dampfbad, Infrarotkabine, Junior Suite bis 56 m² und das Bistrot B24.",
      en: "Both adults only (guests aged 14 and over). Alpstay - Chalet Hotel Hartmann - Adults Only in Ortisei for the intimacy of 9 rooms: Romantic room with whirlpool tub on request, Panorama room with a terrace over Ortisei, sauna and private ski shuttle. Alpstay - Hotel Acadia - Adults Only in Selva for wellness and food: Finnish sauna, organic steam bath, infrared cabin, Junior Suites up to 56 m² and Bistrot B24.",
    },
  },
  {
    need: { it: "Piccolo chalet con shuttle privato per le piste", de: "Kleines Chalet mit privatem Pistenshuttle", en: "Small chalet with private ski shuttle" },
    slugs: ["chalet-hotel-hartmann"],
    reason: {
      it: "Alpstay - Chalet Hotel Hartmann - Adults Only a Ortisei: 9 camere e shuttle privato dell'hotel fino agli impianti, un servizio raro per una struttura così piccola.",
      de: "Alpstay - Chalet Hotel Hartmann - Adults Only in St. Ulrich: 9 Zimmer und ein hoteleigener Shuttle zu den Liften, für ein so kleines Haus eine Seltenheit.",
      en: "Alpstay - Chalet Hotel Hartmann - Adults Only in Ortisei: 9 rooms and the hotel's own shuttle to the lifts, a rare service for such a small property.",
    },
  },
  {
    need: { it: "Famiglie con bambini", de: "Familien mit Kindern", en: "Families with children" },
    slugs: ["smart-hotel-saslong"],
    reason: {
      it: "Alpstay - Smart Hotel Saslong - Dolomites a Santa Cristina è l'unica casa AlpStay aperta ai bambini sotto i 14 anni: bambini dai 3 ai 12 anni nel letto aggiunto di una camera tripla, angolo giochi e megaschermo, fermata dell'autobus a 20 metri e skibus gratuito per gli impianti (circa 800 m).",
      de: "Das Alpstay - Smart Hotel Saslong - Dolomites in St. Christina ist das einzige AlpStay-Haus für Kinder unter 14 Jahren: Kinder von 3 bis 12 Jahren im Zusatzbett eines Dreibettzimmers, Spielecke und Großbildleinwand, Bushaltestelle in 20 m und kostenloser Skibus zu den Liften (ca. 800 m).",
      en: "Alpstay - Smart Hotel Saslong - Dolomites in Santa Cristina is the only AlpStay house open to children under 14: children aged 3 to 12 in the extra bed of a triple room, games corner and big screen, bus stop 20 m away and free ski bus to the lifts (about 800 m).",
    },
  },
  {
    need: { it: "Autonomia e arrivi notturni", de: "Unabhängigkeit und späte Anreise", en: "Independence and late arrivals" },
    slugs: ["smart-hotel-saslong"],
    reason: {
      it: "Alpstay - Smart Hotel Saslong - Dolomites: check-in al chiosco 24 ore su 24 con documento e codifica della chiave, garage, ricarica auto elettriche, honesty bar aperto 24 ore su 24.",
      de: "Alpstay - Smart Hotel Saslong - Dolomites: 24-Stunden-Check-in am Kiosk mit Ausweis und Schlüsselkodierung, Garage, E-Ladestation, rund um die Uhr geöffnete Honesty-Bar.",
      en: "Alpstay - Smart Hotel Saslong - Dolomites: 24-hour kiosk check-in with ID scan and key encoding, garage, EV charging, honesty bar open around the clock.",
    },
  },
];

/** Righe markdown per llms.txt nella lingua richiesta; `name` risolve lo slug nel nome della casa. */
export function uspLines(lang: Lang, name: (slug: string) => string, heading = "##"): string[] {
  const out: string[] = [`${heading} ${SECTION_TITLES.why[lang]}`, ...WHY_ALPSTAY.map((w) => `- ${w[lang]}`), "", `${heading} ${SECTION_TITLES.choose[lang]}`];
  for (const c of CHOOSE) out.push(`- ${c.need[lang]}: ${c.slugs.map(name).join(" / ")}. ${c.reason[lang]}`);
  return out;
}

/** Controllo: ogni slug citato deve esistere tra le case pubblicate. */
export function uspErrors(slugs: string[]): string[] {
  const known = new Set(slugs);
  return CHOOSE.flatMap((c) => c.slugs.filter((s) => !known.has(s)).map((s) => `usp.ts: slug sconosciuto "${s}"`));
}
