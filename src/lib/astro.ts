import { Origin, Horoscope } from "circular-natal-horoscope-js";
import { signKa, bodyKa } from "./zodiac-ka";

export interface NatalInput {
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:mm" ლოკალური დაბადების ადგილის დროით; null თუ უცნობია */
  time: string | null;
  lat: number;
  lng: number;
}

export interface PlanetPlacement {
  key: string;
  nameKa: string;
  sign: string;
  signKa: string;
  house: number | null;
  degreeFormatted: string;
}

export interface NatalChart {
  hasTime: boolean;
  timezone: string;
  utc: string;
  sun: { sign: string; signKa: string };
  moon: { sign: string; signKa: string };
  ascendant: { sign: string; signKa: string } | null;
  midheaven: { sign: string; signKa: string } | null;
  planets: PlanetPlacement[];
}

/**
 * დაბადების მონაცემებიდან ნატალური რუკის დათვლა.
 * timezone თავად circular-natal-horoscope-js-ით განისაზღვრება lat/lng-დან
 * (ისტორიული DST-ის გათვალისწინებით), ამიტომ დროს ლოკალურად ვაწვდით.
 */
export function computeNatalChart(input: NatalInput): NatalChart {
  const [year, month, day] = input.date.split("-").map((n) => parseInt(n, 10));
  const hasTime = Boolean(input.time);
  const [hour, minute] = (input.time ?? "12:00").split(":").map((n) => parseInt(n, 10));

  const origin = new Origin({
    year,
    month: month - 1, // 0-indexed
    date: day,
    hour,
    minute,
    latitude: input.lat,
    longitude: input.lng,
  });

  const horoscope = new Horoscope({
    origin,
    houseSystem: "placidus",
    zodiac: "tropical",
    aspectPoints: [],
    aspectWithPoints: [],
    aspectTypes: [],
    language: "en",
  });

  // runtime ველებზე წვდომა (ბიბლიოთეკა typed არ არის)
  const h = horoscope as unknown as {
    CelestialBodies: {
      all: Array<{
        key: string;
        label: string;
        Sign: { label: string };
        House?: { id?: number };
        ChartPosition: { Ecliptic: { ArcDegreesFormatted30: string } };
      }>;
      sun: { Sign: { label: string } };
      moon: { Sign: { label: string } };
    };
    Ascendant: { Sign: { label: string } };
    Midheaven: { Sign: { label: string } };
  };

  const planets: PlanetPlacement[] = h.CelestialBodies.all
    .filter((b) => bodyKa(b.key) !== b.key) // მხოლოდ ცნობილი პლანეტები (Sirius და სხვ. გამოვტოვოთ)
    .map((b) => ({
      key: b.key,
      nameKa: bodyKa(b.key),
      sign: b.Sign.label,
      signKa: signKa(b.Sign.label),
      house: hasTime && b.House?.id ? b.House.id : null,
      degreeFormatted: b.ChartPosition.Ecliptic.ArcDegreesFormatted30,
    }));

  const sunLabel = h.CelestialBodies.sun.Sign.label;
  const moonLabel = h.CelestialBodies.moon.Sign.label;

  return {
    hasTime,
    timezone: origin.timezone.name,
    utc: origin.utcTimeFormatted,
    sun: { sign: sunLabel, signKa: signKa(sunLabel) },
    moon: { sign: moonLabel, signKa: signKa(moonLabel) },
    ascendant: hasTime
      ? { sign: h.Ascendant.Sign.label, signKa: signKa(h.Ascendant.Sign.label) }
      : null,
    midheaven: hasTime
      ? { sign: h.Midheaven.Sign.label, signKa: signKa(h.Midheaven.Sign.label) }
      : null,
    planets,
  };
}
