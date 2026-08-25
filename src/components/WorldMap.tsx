import { memo, useCallback, useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";
import type { Country } from "../types";
import { countries, findCountryByMapId, regionColor } from "../data";

const TOPOLOGY_URL = `${import.meta.env.BASE_URL}countries-50m.json`;

interface GeographyFeature {
  rsmKey: string;
  id?: string;
  properties: { name?: string };
}

export type ColorMode = "region" | "population" | "government";

interface WorldMapProps {
  selectedId: string | null;
  onSelect: (country: Country, mapName: string) => void;
  colorBy: ColorMode;
  highlightBorders: string[];
}

const POPULATION_STEPS = [
  { max: 1_000_000, color: "#dbe7f0" },
  { max: 10_000_000, color: "#a9cbe0" },
  { max: 50_000_000, color: "#6ea6cc" },
  { max: 200_000_000, color: "#3f7cad" },
  { max: Infinity, color: "#1f4e79" },
];

function populationColor(pop: number | null): string {
  if (pop === null) return "#e5e7eb";
  const step = POPULATION_STEPS.find((s) => pop <= s.max);
  return step ? step.color : "#e5e7eb";
}

const GOVERNMENT_COLORS: Record<string, string> = {
  republic: "#c96f6f",
  monarchy: "#a084c9",
  federal: "#5b9bd5",
  democracy: "#7fb285",
};

function governmentColor(gov: string | null): string {
  if (!gov) return "#e5e7eb";
  const lower = gov.toLowerCase();
  for (const key of Object.keys(GOVERNMENT_COLORS)) {
    if (lower.includes(key)) return GOVERNMENT_COLORS[key];
  }
  return "#c8c2d6";
}

function fillFor(country: Country | undefined, colorBy: ColorMode): string {
  if (!country) return "#e5e7eb";
  if (colorBy === "population") return populationColor(country.population);
  if (colorBy === "government") return governmentColor(country.government);
  return regionColor(country.region);
}

const INITIAL_POSITION = { coordinates: [0, 15] as [number, number], zoom: 1 };

function WorldMapInner({ selectedId, onSelect, colorBy, highlightBorders }: WorldMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [position, setPosition] = useState(INITIAL_POSITION);

  const handleZoomIn = useCallback(() => {
    setPosition((p) => ({ ...p, zoom: Math.min(p.zoom * 1.5, 8) }));
  }, []);
  const handleZoomOut = useCallback(() => {
    setPosition((p) => ({ ...p, zoom: Math.max(p.zoom / 1.5, 1) }));
  }, []);
  const handleReset = useCallback(() => setPosition(INITIAL_POSITION), []);
  const handleMoveEnd = useCallback(
    (pos: { coordinates: [number, number]; zoom: number }) => setPosition(pos),
    []
  );

  return (
    <div className="map-wrap">
      <div className="map-controls">
        <button type="button" onClick={handleZoomIn} aria-label="Zoom in">
          +
        </button>
        <button type="button" onClick={handleZoomOut} aria-label="Zoom out">
          −
        </button>
        <button type="button" onClick={handleReset} aria-label="Reset view">
          ⟳
        </button>
      </div>
      <ComposableMap projection="geoEqualEarth" projectionConfig={{ scale: 165 }} className="map-svg">
        <ZoomableGroup
          center={position.coordinates}
          zoom={position.zoom}
          onMoveEnd={handleMoveEnd}
          minZoom={1}
          maxZoom={8}
        >
          <Geographies geography={TOPOLOGY_URL}>
            {({ geographies }: { geographies: GeographyFeature[] }) =>
              geographies.map((geo) => {
                const country = findCountryByMapId(geo.id, geo.properties.name);
                const isSelected = !!country && country.id === selectedId;
                const isBorder = !!country && highlightBorders.includes(country.cca3);
                const fill = fillFor(country, colorBy);
                const strokeColor = isSelected
                  ? "var(--map-stroke-selected)"
                  : isBorder
                    ? "var(--map-stroke-border)"
                    : "var(--map-stroke)";
                const strokeWidth = isSelected ? 1.6 : isBorder ? 1.1 : 0.4;
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseEnter={() => country && setHoveredId(country.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => country && onSelect(country, geo.properties.name ?? "")}
                    tabIndex={country ? 0 : -1}
                    style={{
                      default: {
                        fill,
                        stroke: strokeColor,
                        strokeWidth,
                        outline: "none",
                        cursor: country ? "pointer" : "default",
                        transition: "fill 0.15s ease",
                      },
                      hover: {
                        fill,
                        stroke: "var(--map-stroke-hover)",
                        strokeWidth: Math.max(strokeWidth, 1),
                        outline: "none",
                        cursor: country ? "pointer" : "default",
                        filter: country ? "brightness(1.12)" : "none",
                      },
                      pressed: {
                        fill,
                        stroke: "var(--map-stroke-hover)",
                        strokeWidth: Math.max(strokeWidth, 1),
                        outline: "none",
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
      {hoveredId && countries[hoveredId] && (
        <div className="map-hint">{countries[hoveredId].name}</div>
      )}
    </div>
  );
}

export default memo(WorldMapInner);
