export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export interface Country {
  id: string;
  cca2: string;
  cca3: string;
  name: string;
  officialName: string;
  capital: string[];
  region: string;
  subregion: string;
  languages: string[];
  currencies: Currency[];
  borders: string[];
  area: number | null;
  landlocked: boolean;
  independent: boolean;
  unMember: boolean;
  unRegionalGroup: string | null;
  status: string | null;
  callingCode: string | null;
  tld: string[];
  latlng: [number, number] | null;
  flagEmoji: string;
  demonym: string | null;
  government: string | null;
  population: number | null;
  populationDensity: number | null;
  lifeExpectancy: number | null;
  religion: string | null;
  nationalSymbol: string | null;
  nationalDish: string | null;
  independenceDate: string | null;
  avgYearlyTemp: number | null;
}

export type CountryMap = Record<string, Country>;
