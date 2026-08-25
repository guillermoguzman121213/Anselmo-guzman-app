# World Geopolitics Explorer

An interactive geopolitical map of every country and territory in the world. Built with React, TypeScript, and Vite.

## Features

- Interactive SVG world map (pan, zoom, click) covering 250 countries and territories
- Detail panel per country: capital, population, area, government type, UN membership, sovereignty status, languages, currencies, religion, national symbols/dishes, calling code, TLD, and neighboring countries
- Search-as-you-type country lookup
- Color the map by region, population, or government type
- Click a bordering country in the detail panel to jump straight to it
- Light/dark theme, responsive down to mobile (detail panel becomes a bottom sheet)

## Data

Country data is merged at build time from the [`world-countries`](https://github.com/mledoze/countries) and
[`country-json`](https://github.com/samayo/country-json) npm packages, keyed by ISO 3166-1 numeric code to match
the [`world-atlas`](https://github.com/topojson/world-atlas) TopoJSON used for the map geometry. Regenerate the
merged dataset (`src/data/countries.generated.json`, `src/data/countries-by-name.generated.json`, and
`public/countries-50m.json`) with:

```bash
node scripts/build-data.mjs
```

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```
