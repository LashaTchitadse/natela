// ადგილის სახელი → კოორდინატები (OpenStreetMap Nominatim, უფასო).
// Nominatim მოითხოვს ნამდვილ User-Agent-ს და მაქს. 1 req/sec.
export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
}

export async function geocodePlace(query: string): Promise<GeocodeResult | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("accept-language", "ka");
  url.searchParams.set("q", query);

  const res = await fetch(url, {
    headers: {
      "User-Agent": process.env.NOMINATIM_USER_AGENT ?? "mkitxavi/0.1",
    },
  });
  if (!res.ok) throw new Error(`geocode failed: ${res.status}`);

  const data = (await res.json()) as Array<{
    lat: string;
    lon: string;
    display_name: string;
  }>;
  if (!data.length) return null;

  return {
    lat: parseFloat(data[0].lat),
    lng: parseFloat(data[0].lon),
    displayName: data[0].display_name,
  };
}
