import type { Country } from "../types";
import { countriesByCca3, formatArea, formatNumber, regionColor } from "../data";

interface DetailPanelProps {
  country: Country | null;
  onSelectBorder: (country: Country) => void;
  onClose: () => void;
}

function Stat({ label, value }: { label: string; value: string | number | null }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function DetailPanel({ country, onSelectBorder, onClose }: DetailPanelProps) {
  if (!country) {
    return (
      <aside className="detail-panel detail-empty">
        <div className="empty-state">
          <span className="empty-globe">🌐</span>
          <h2>Select a country</h2>
          <p>Click any country on the map, or search by name, to see its geopolitical profile.</p>
        </div>
      </aside>
    );
  }

  const borderCountries = country.borders
    .map((code) => countriesByCca3[code])
    .filter((c): c is Country => !!c);

  return (
    <aside className="detail-panel" aria-live="polite">
      <button type="button" className="close-btn" onClick={onClose} aria-label="Close details">
        ×
      </button>
      <header className="detail-header">
        <div className="detail-flag" aria-hidden="true">
          {country.flagEmoji}
        </div>
        <div>
          <h2>{country.name}</h2>
          <p className="official-name">{country.officialName}</p>
        </div>
      </header>

      <div className="region-chip" style={{ background: regionColor(country.region) }}>
        {country.region}
        {country.subregion ? ` · ${country.subregion}` : ""}
      </div>

      <section>
        <h3>Overview</h3>
        <dl className="stat-grid">
          <Stat label="Capital" value={country.capital.join(", ") || null} />
          <Stat label="Population" value={formatNumber(country.population)} />
          <Stat
            label="Population density"
            value={country.populationDensity ? `${country.populationDensity} / km²` : null}
          />
          <Stat label="Area" value={formatArea(country.area)} />
          <Stat label="Life expectancy" value={country.lifeExpectancy ? `${country.lifeExpectancy} yrs` : null} />
          <Stat label="Avg. yearly temp" value={country.avgYearlyTemp !== null ? `${country.avgYearlyTemp}°C` : null} />
        </dl>
      </section>

      <section>
        <h3>Government &amp; Status</h3>
        <dl className="stat-grid">
          <Stat label="Government type" value={country.government} />
          <Stat label="UN member" value={country.unMember ? "Yes" : "No"} />
          <Stat label="Sovereignty status" value={country.status} />
          <Stat label="Independent" value={country.independent ? "Yes" : "No"} />
          <Stat label="Independence" value={country.independenceDate} />
          <Stat label="UN regional group" value={country.unRegionalGroup} />
          <Stat label="Landlocked" value={country.landlocked ? "Yes" : "No"} />
        </dl>
      </section>

      <section>
        <h3>People &amp; Culture</h3>
        <dl className="stat-grid">
          <Stat label="Languages" value={country.languages.join(", ") || null} />
          <Stat label="Demonym" value={country.demonym} />
          <Stat label="Religion" value={country.religion} />
          <Stat label="National symbol" value={country.nationalSymbol} />
          <Stat label="National dish" value={country.nationalDish} />
        </dl>
      </section>

      <section>
        <h3>Identifiers</h3>
        <dl className="stat-grid">
          <Stat
            label="Currencies"
            value={
              country.currencies.length
                ? country.currencies.map((c) => `${c.name} (${c.symbol || c.code})`).join(", ")
                : null
            }
          />
          <Stat label="Calling code" value={country.callingCode} />
          <Stat label="Internet TLD" value={country.tld.join(", ") || null} />
          <Stat label="ISO codes" value={`${country.cca2} / ${country.cca3}`} />
        </dl>
      </section>

      {borderCountries.length > 0 && (
        <section>
          <h3>Borders</h3>
          <div className="border-chips">
            {borderCountries.map((b) => (
              <button
                type="button"
                key={b.cca3}
                className="border-chip"
                onClick={() => onSelectBorder(b)}
              >
                <span aria-hidden="true">{b.flagEmoji}</span> {b.name}
              </button>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}
