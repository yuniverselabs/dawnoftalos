export type GeoLocation = { country: string; region: string; city?: string };

function safeHeader(value: string | null, max: number) {
  if (!value) return "Unknown";
  try { return decodeURIComponent(value).replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max) || "Unknown"; }
  catch { return value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max) || "Unknown"; }
}

export function geoFromHeaders(headers: Headers): GeoLocation {
  const country = safeHeader(headers.get("x-vercel-ip-country"), 3);
  return {
    country: /^[A-Za-z]{2}$/.test(country) ? country.toUpperCase() : "Unknown",
    region: safeHeader(headers.get("x-vercel-ip-country-region"), 12),
    city: safeHeader(headers.get("x-vercel-ip-city"), 80),
  };
}

export function countryName(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return code || "Unknown";
  try { return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code; }
  catch { return code; }
}

export function locationLabel(location: GeoLocation) {
  const parts = [location.city, location.region, countryName(location.country)]
    .filter((value): value is string => Boolean(value && value !== "Unknown"));
  return parts.length ? [...new Set(parts)].join(", ") : "Unknown";
}

export function parseLocationHash(raw: unknown): Record<string, GeoLocation> {
  const entries: [string, unknown][] = Array.isArray(raw)
    ? Array.from({ length: Math.floor(raw.length / 2) }, (_, index) => [String(raw[index * 2]), raw[index * 2 + 1]])
    : raw && typeof raw === "object" ? Object.entries(raw) : [];
  return Object.fromEntries(entries.flatMap(([ip, value]) => {
    try {
      const parsed = JSON.parse(String(value)) as GeoLocation;
      return parsed && typeof parsed.country === "string" && typeof parsed.region === "string" ? [[ip, parsed]] : [];
    } catch { return []; }
  }));
}
