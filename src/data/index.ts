import raw from "./countries.generated.json";
import byNameRaw from "./countries-by-name.generated.json";
import type { Country, CountryMap } from "../types";

export const countries: CountryMap = raw as unknown as CountryMap;
export const countryIdsByName: Record<string, string> = byNameRaw as Record<string, string>;

export const countryList: Country[] = Object.values(countries).sort((a, b) =>
  a.name.localeCompare(b.name)
);

export const countriesByCca3: Record<string, Country> = Object.fromEntries(
  countryList.map((c) => [c.cca3, c])
);

export const REGIONS = [
  "Africa",
  "Americas",
  "Antarctic",
  "Asia",
  "Europe",
  "Oceania",
] as const;

export const REGION_COLORS: Record<string, string> = {
  Africa: "#e0a458",
  Americas: "#5b9bd5",
  Antarctic: "#8fa6ad",
  Asia: "#c96f6f",
  Europe: "#7fb285",
  Oceania: "#a084c9",
};

export function regionColor(region: string | undefined): string {
  return (region && REGION_COLORS[region]) || "#9aa5ad";
}

const normalizeCache = new Map<string, string>();
export function normalizeName(name: string): string {
  const cached = normalizeCache.get(name);
  if (cached) return cached;
  const n = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[().,'’]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  normalizeCache.set(name, n);
  return n;
}

export function findCountryByMapId(
  id: string | undefined,
  mapName: string | undefined
): Country | undefined {
  if (id && countries[id]) return countries[id];
  if (mapName) {
    const key = countryIdsByName[normalizeName(mapName)];
    if (key && countries[key]) return countries[key];
  }
  return undefined;
}

export function formatNumber(n: number | null): string {
  if (n === null || n === undefined) return "Unknown";
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatArea(n: number | null): string {
  if (n === null || n === undefined) return "Unknown";
  return `${new Intl.NumberFormat("en-US").format(Math.round(n))} km²`;
}
