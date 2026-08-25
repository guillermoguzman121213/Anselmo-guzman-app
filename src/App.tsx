import { useCallback, useState } from "react";
import "./App.css";
import WorldMap, { type ColorMode } from "./components/WorldMap";
import DetailPanel from "./components/DetailPanel";
import SearchBar from "./components/SearchBar";
import Legend from "./components/Legend";
import type { Country } from "./types";
import { countryList } from "./data";

export default function App() {
  const [selected, setSelected] = useState<Country | null>(null);
  const [colorBy, setColorBy] = useState<ColorMode>("region");

  const handleSelect = useCallback((country: Country) => {
    setSelected(country);
  }, []);

  const handleClose = useCallback(() => setSelected(null), []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            🌍
          </span>
          <div>
            <h1>World Geopolitics Explorer</h1>
            <p>{countryList.length} countries &amp; territories — click any to explore</p>
          </div>
        </div>
        <SearchBar onSelect={handleSelect} />
      </header>

      <main className="app-main">
        <div className="map-column">
          <WorldMap
            selectedId={selected?.id ?? null}
            onSelect={handleSelect}
            colorBy={colorBy}
            highlightBorders={selected?.borders ?? []}
          />
          <Legend colorBy={colorBy} onChangeColorBy={setColorBy} />
        </div>
        <DetailPanel country={selected} onSelectBorder={handleSelect} onClose={handleClose} />
      </main>
    </div>
  );
}
