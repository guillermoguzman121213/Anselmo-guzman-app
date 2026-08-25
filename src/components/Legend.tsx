import { REGIONS, REGION_COLORS } from "../data";
import type { ColorMode } from "./WorldMap";

interface LegendProps {
  colorBy: ColorMode;
  onChangeColorBy: (mode: ColorMode) => void;
}

const POPULATION_LEGEND = [
  { label: "< 1M", color: "#dbe7f0" },
  { label: "1M–10M", color: "#a9cbe0" },
  { label: "10M–50M", color: "#6ea6cc" },
  { label: "50M–200M", color: "#3f7cad" },
  { label: "200M+", color: "#1f4e79" },
];

const GOVERNMENT_LEGEND = [
  { label: "Republic", color: "#c96f6f" },
  { label: "Monarchy", color: "#a084c9" },
  { label: "Federal", color: "#5b9bd5" },
  { label: "Democracy", color: "#7fb285" },
  { label: "Other", color: "#c8c2d6" },
];

export default function Legend({ colorBy, onChangeColorBy }: LegendProps) {
  const items =
    colorBy === "region"
      ? REGIONS.map((r) => ({ label: r, color: REGION_COLORS[r] }))
      : colorBy === "population"
        ? POPULATION_LEGEND
        : GOVERNMENT_LEGEND;

  return (
    <div className="legend">
      <div className="legend-toggle" role="tablist" aria-label="Color map by">
        {(["region", "population", "government"] as const).map((mode) => (
          <button
            type="button"
            key={mode}
            role="tab"
            aria-selected={colorBy === mode}
            className={colorBy === mode ? "active" : ""}
            onClick={() => onChangeColorBy(mode)}
          >
            {mode === "region" ? "Region" : mode === "population" ? "Population" : "Government"}
          </button>
        ))}
      </div>
      <div className="legend-swatches">
        {items.map((item) => (
          <div className="legend-item" key={item.label}>
            <span className="swatch" style={{ background: item.color }} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
