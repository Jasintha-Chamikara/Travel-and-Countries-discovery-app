import type { Continent, CountrySummary } from '../types';

/** Flag image from flagcdn.com (free, no key). Widths: 20, 40, 80, 160, 320, 640, 1280. */
export const flagUrl = (code: string, width: 160 | 320 | 640 = 320): string =>
  `https://flagcdn.com/w${width}/${code.toLowerCase()}.png`;

export const ALL_CONTINENTS = 'ALL';

export interface CountryFilter {
  query: string;
  continent: string;
}

const normalise = (value: string) =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Filters by continent and by a free-text match on name, capital or code. */
export function filterCountries(
  countries: readonly CountrySummary[],
  { query, continent }: CountryFilter,
): CountrySummary[] {
  const needle = normalise(query);
  return countries.filter(country => {
    if (continent !== ALL_CONTINENTS && country.continent.code !== continent) {
      return false;
    }
    if (!needle) {
      return true;
    }
    return (
      normalise(country.name).includes(needle) ||
      normalise(country.capital ?? '').includes(needle) ||
      country.code.toLowerCase() === needle
    );
  });
}

/** Unique continents present in the list, sorted by name. */
export function getContinents(
  countries: readonly CountrySummary[],
): Continent[] {
  const byCode = new Map<string, Continent>();
  countries.forEach(c => byCode.set(c.continent.code, c.continent));
  return [...byCode.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Responsive grid: 1 column on phones, 2 on small tablets, 3 on large screens. */
export function getColumnCount(width: number): number {
  if (width >= 900) {
    return 3;
  }
  if (width >= 600) {
    return 2;
  }
  return 1;
}
