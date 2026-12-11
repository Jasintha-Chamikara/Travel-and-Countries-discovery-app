export interface Continent {
  code: string;
  name: string;
}

/** A country as shown in lists (Home, Favourites). */
export interface CountrySummary {
  /** ISO 3166-1 alpha-2 code, e.g. "LK". Used as the item ID everywhere. */
  code: string;
  name: string;
  capital: string | null;
  emoji: string;
  continent: Continent;
}

export interface Language {
  code: string;
  name: string;
  native: string;
}

export interface Subdivision {
  code: string;
  name: string;
}

export interface CountryDetails extends CountrySummary {
  native: string;
  phone: string;
  currencies: string[];
  languages: Language[];
  subdivisions: Subdivision[];
}
