/**
 * Dove leggere le recensioni pubbliche di ogni casa AlpStay.
 * Gli ID sono copiati identici dai portali (Booking hotel_id, Google feature_id/place_id,
 * TripAdvisor dNNN, Expedia hNNN, Trip.com hotel-detail-NNN): non vanno mai modificati.
 *
 * Non inclusi, con motivo:
 * - Airbnb: le tre case non hanno annunci; gli annunci "Alpstay" su Airbnb (Villa Shangrila, Naturno,
 *   Parcines) sono di un'altra azienda con lo stesso nome.
 * - TrustYou: non ha una pagina pubblica del punteggio; serve l'accesso al conto TrustYou dell'hotel.
 * - Hotels.com, Orbitz e altri marchi Expedia mostrano le stesse recensioni di Expedia (un solo dato).
 * - Agoda: quasi solo recensioni importate da Booking (proprie: 41 Saslong, 2 Hartmann, 0 Acadia al 15/12/2026),
 *   senza un punteggio complessivo proprio: sarebbe un doppione di Booking.
 * - Kayak, Trivago, Skyscanner sono comparatori: ripubblicano punteggi di altri portali.
 */

export type ReviewSource = "booking" | "google" | "tripadvisor" | "expedia" | "tripcom";

export interface ReviewSourceIds {
  booking: { hotelId: number; ufi: number; url: string };
  google: { featureId: string; placeId: string; url: string };
  tripadvisor: { id: string; url: string };
  expedia: { id: string; url: string };
  tripcom: { id: string; url: string };
}

/** Chiave = slug della casa in facts.json */
export const REVIEW_SOURCES: Readonly<Record<string, ReviewSourceIds>> = {
  "smart-hotel-saslong": {
    booking: { hotelId: 318087, ufi: -128318, url: "https://www.booking.com/hotel/it/smart-saslong.html" },
    google: { featureId: "0x4778136f3fbc49b9:0x87d1916ec67571ad", placeId: "ChIJuUm8P28TeEcRrXF1xm6R0Yc", url: "https://www.google.com/maps/place/?q=place_id:ChIJuUm8P28TeEcRrXF1xm6R0Yc" },
    tripadvisor: { id: "d1740585", url: "https://www.tripadvisor.com/Hotel_Review-g194904-d1740585-Reviews-Alpstay_Smart_Hotel_Saslong-Santa_Cristina_Valgardena_Val_Gardena_Province_of_South_Ty.html" },
    expedia: { id: "h4603543", url: "https://www.expedia.com/Santa-Cristina-Val-Gardena-Hotels-Smart-Hotel-Saslong.h4603543.Hotel-Information" },
    tripcom: { id: "4227648", url: "https://www.trip.com/hotels/santa-cristina-in-val-gardena-hotel-detail-4227648/alpstay-smart-hotel-saslong/" },
  },
  "chalet-hotel-hartmann": {
    booking: { hotelId: 359622, ufi: -123483, url: "https://www.booking.com/hotel/it/hartmann.html" },
    google: { featureId: "0x47781303d078aa09:0x58cee1fbfe021bc2", placeId: "ChIJCap40AMTeEcRwhsC_vvhzlg", url: "https://www.google.com/maps/place/?q=place_id:ChIJCap40AMTeEcRwhsC_vvhzlg" },
    tripadvisor: { id: "d497424", url: "https://www.tripadvisor.com/Hotel_Review-g194841-d497424-Reviews-Alpstay_Chalet_Hotel_Hartmann_Adults_Only-Ortisei_Val_Gardena_Province_of_South_Tyrol_T.html" },
    expedia: { id: "h6415358", url: "https://www.expedia.com/Ortisei-Hotels-Chalet-Hotel-Hartmann-Adults-Only.h6415358.Hotel-Information" },
    tripcom: { id: "7042316", url: "https://www.trip.com/hotels/ortisei-hotel-detail-7042316/alpstay-chalet-hotel-hartmann-adults-only/" },
  },
  "hotel-acadia": {
    booking: { hotelId: 359617, ufi: 900039352, url: "https://www.booking.com/hotel/it/acadia.html" },
    google: { featureId: "0x477814e57ab412b3:0xc6e372ef83d0e85a", placeId: "ChIJsxK0euUUeEcRWujQg-9y48Y", url: "https://www.google.com/maps/place/?q=place_id:ChIJsxK0euUUeEcRWujQg-9y48Y" },
    tripadvisor: { id: "d267807", url: "https://www.tripadvisor.com/Hotel_Review-g194912-d267807-Reviews-Alpstay_Hotel_Acadia_Adults_Only-Selva_di_Val_Gardena_Val_Gardena_Province_of_South_Tyr.html" },
    expedia: { id: "h6309433", url: "https://www.expedia.com/Selva-Di-Val-Gardena-Hotels-Hotel-Acadia-Mountain-Home-Adults-Only.h6309433.Hotel-Information" },
    tripcom: { id: "4378844", url: "https://www.trip.com/hotels/selva-di-val-gardena-hotel-detail-4378844/alpstay-hotel-acadia-adults-only/" },
  },
};

export const SOURCE_LABEL: Readonly<Record<ReviewSource, string>> = {
  booking: "Booking.com",
  google: "Google",
  tripadvisor: "Tripadvisor",
  expedia: "Expedia (anche Hotels.com)",
  tripcom: "Trip.com",
};

export const SOURCE_SCALE: Readonly<Record<ReviewSource, 5 | 10>> = {
  booking: 10,
  google: 5,
  tripadvisor: 5,
  expedia: 10,
  tripcom: 10,
};

/** Fonti su cui la media degli ultimi 30 giorni è calcolabile su TUTTE le recensioni del periodo (lista per data). */
export const LAST30_SOURCES: readonly ReviewSource[] = ["booking", "google"];
