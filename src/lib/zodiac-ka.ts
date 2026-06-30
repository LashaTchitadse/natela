// ზოდიაქოს ნიშნებისა და პლანეტების ქართული სახელები — ნარატივის კონსისტენტურობისთვის.
export const SIGN_KA: Record<string, string> = {
  Aries: "ვერძი",
  Taurus: "კურო",
  Gemini: "ტყუპები",
  Cancer: "კირჩხიბი",
  Leo: "ლომი",
  Virgo: "ქალწული",
  Libra: "სასწორი",
  Scorpio: "მორიელი",
  Sagittarius: "მშვილდოსანი",
  Capricorn: "თხის რქა",
  Aquarius: "მერწყული",
  Pisces: "თევზები",
};

export const BODY_KA: Record<string, string> = {
  sun: "მზე",
  moon: "მთვარე",
  mercury: "მერკური",
  venus: "ვენერა",
  mars: "მარსი",
  jupiter: "იუპიტერი",
  saturn: "სატურნი",
  uranus: "ურანი",
  neptune: "ნეპტუნი",
  pluto: "პლუტონი",
  chiron: "ქირონი",
};

export function signKa(label: string): string {
  return SIGN_KA[label] ?? label;
}

export function bodyKa(key: string): string {
  return BODY_KA[key] ?? key;
}
