// Build-time script: merges world-countries + country-json + world-atlas topojson
// into a single static JSON dataset keyed by ISO-3166-1 numeric code (3-digit string,
// matching the `id` field used by world-atlas topojson geometries).
//
// Run with: node scripts/build-data.mjs
// Output: src/data/countries.generated.json

import { writeFileSync, readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const worldCountries = JSON.parse(
  readFileSync(path.join(root, "node_modules/world-countries/countries.json"), "utf8")
);

function loadCountryJson(file) {
  return JSON.parse(
    readFileSync(path.join(root, `node_modules/country-json/src/${file}.json`), "utf8")
  );
}

const govType = loadCountryJson("country-by-government-type");
const population = loadCountryJson("country-by-population");
const populationDensity = loadCountryJson("country-by-population-density");
const lifeExpectancy = loadCountryJson("country-by-life-expectancy");
const religion = loadCountryJson("country-by-religion");
const nationalSymbol = loadCountryJson("country-by-national-symbol");
const nationalDish = loadCountryJson("country-by-national-dish");
const independenceDate = loadCountryJson("country-by-independence-date");
const yearlyTemp = loadCountryJson("country-by-yearly-average-temperature");

// Normalizes a country name for fuzzy matching between the two datasets.
function normalize(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[().,'’]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Manual aliases: world-countries cca3 -> country-json "country" field.
// Filled in from the unmatched report below during development.
const ALIASES = {
  USA: "United States",
  KOR: "South Korea",
  PRK: "North Korea",
  RUS: "Russia",
  COD: "The Democratic Republic of Congo",
  COG: "Congo",
  CIV: "Ivory Coast",
  CZE: "Czech Republic",
  MMR: "Myanmar",
  SWZ: "Swaziland",
  MKD: "Macedonia",
  CPV: "Cape Verde",
  BRN: "Brunei",
  LAO: "Laos",
  SYR: "Syria",
  VAT: "Holy See (Vatican City State)",
  VEN: "Venezuela",
  BOL: "Bolivia",
  IRN: "Iran",
  GMB: "Gambia",
  BHS: "Bahamas",
  MDA: "Moldova",
  TZA: "Tanzania",
  FSM: "Micronesia, Federated States of",
  TWN: "Taiwan",
  PSE: "Palestine",
  GBR: "United Kingdom",
  SSD: "South Sudan",
  TLS: "East Timor",
  CAF: "Central African Republic",
  ARE: "United Arab Emirates",
  DOM: "Dominican Republic",
  LKA: "Sri Lanka",
  SLB: "Solomon Islands",
  KNA: "Saint Kitts and Nevis",
  LCA: "Saint Lucia",
  VCT: "Saint Vincent and the Grenadines",
  STP: "Sao Tome and Principe",
  VNM: "Vietnam",
  FJI: "Fiji Islands",
  TUR: "Turkey",
  MNE: "Montenegro",
};

function buildIndex(list, nameKey = "country") {
  const byNormalized = new Map();
  for (const entry of list) {
    const n = normalize(entry[nameKey]);
    if (n && !byNormalized.has(n)) byNormalized.set(n, entry);
  }
  return byNormalized;
}

const idxGov = buildIndex(govType);
const idxPop = buildIndex(population);
const idxPopDensity = buildIndex(populationDensity);
const idxLifeExp = buildIndex(lifeExpectancy);
const idxReligion = buildIndex(religion);
const idxSymbol = buildIndex(nationalSymbol);
const idxDish = buildIndex(nationalDish);
const idxIndep = buildIndex(independenceDate);
const idxTemp = buildIndex(yearlyTemp);

function lookup(index, cca3, commonName) {
  const alias = ALIASES[cca3];
  if (alias) {
    const hit = index.get(normalize(alias));
    if (hit) return hit;
  }
  return index.get(normalize(commonName));
}

const unmatched = [];
const result = {};
const byName = {};

for (const c of worldCountries) {
  // Kosovo has no assigned ISO 3166-1 numeric code; key it by its
  // user-assigned alpha-3 code instead so it still ships in the dataset.
  const ccn3 = c.ccn3 || c.cca3;

  const gov = lookup(idxGov, c.cca3, c.name.common);
  const pop = lookup(idxPop, c.cca3, c.name.common);
  const popDensity = lookup(idxPopDensity, c.cca3, c.name.common);
  const lifeExp = lookup(idxLifeExp, c.cca3, c.name.common);
  const rel = lookup(idxReligion, c.cca3, c.name.common);
  const symbol = lookup(idxSymbol, c.cca3, c.name.common);
  const dish = lookup(idxDish, c.cca3, c.name.common);
  const indep = lookup(idxIndep, c.cca3, c.name.common);
  const temp = lookup(idxTemp, c.cca3, c.name.common);

  if (!gov || !pop) {
    unmatched.push(c.name.common);
  }

  result[ccn3] = {
    id: ccn3,
    cca2: c.cca2,
    cca3: c.cca3,
    name: c.name.common,
    officialName: c.name.official,
    capital: c.capital ?? [],
    region: c.region,
    subregion: c.subregion,
    languages: c.languages ? Object.values(c.languages) : [],
    currencies: c.currencies
      ? Object.entries(c.currencies).map(([code, cur]) => ({
          code,
          name: cur.name,
          symbol: cur.symbol,
        }))
      : [],
    borders: c.borders ?? [],
    area: c.area ?? null,
    landlocked: c.landlocked ?? false,
    independent: c.independent ?? false,
    unMember: c.unMember ?? false,
    unRegionalGroup: c.unRegionalGroup || null,
    status: c.status ?? null,
    // Only append the suffix when it's unambiguous (a single suffix). Countries
    // sharing a country code across many area codes (US/Canada under NANP,
    // Russia's legacy USSR suffixes) would otherwise get a misleading digit
    // sequence like "+1201" instead of "+1".
    callingCode: c.idd?.root
      ? c.idd.root + (c.idd.suffixes?.length === 1 ? c.idd.suffixes[0] : "")
      : null,
    tld: c.tld ?? [],
    latlng: c.latlng ?? null,
    flagEmoji: c.flag ?? "",
    demonym: c.demonyms?.eng?.m ?? null,
    government: gov?.government ?? null,
    population: pop?.population ?? null,
    populationDensity: popDensity?.population_density ?? null,
    lifeExpectancy: lifeExp?.life_expectancy ?? null,
    religion: rel?.religion ?? null,
    nationalSymbol: symbol?.national_symbol ?? null,
    nationalDish: dish?.dish ?? null,
    independenceDate: indep?.independence_date ?? null,
    avgYearlyTemp: temp?.yearly_avg_temp ?? null,
  };
  byName[normalize(c.name.common)] = ccn3;
}

const outDir = path.join(root, "src/data");
mkdirSync(outDir, { recursive: true });
writeFileSync(
  path.join(outDir, "countries.generated.json"),
  JSON.stringify(result)
);
writeFileSync(
  path.join(outDir, "countries-by-name.generated.json"),
  JSON.stringify(byName)
);

// The topojson is served as a static asset (fetched at runtime) rather than
// bundled into the JS, since it's large (~750KB) and rarely changes.
mkdirSync(path.join(root, "public"), { recursive: true });
copyFileSync(
  path.join(root, "node_modules/world-atlas/countries-50m.json"),
  path.join(root, "public/countries-50m.json")
);

console.log(`Built ${Object.keys(result).length} countries.`);
if (unmatched.length) {
  console.log(`\nUnmatched against country-json (no government/population data), ${unmatched.length}:`);
  console.log(unmatched.join(", "));
}
