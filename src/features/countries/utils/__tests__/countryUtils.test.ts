import type { CountrySummary } from '../../types';
import {
  ALL_CONTINENTS,
  filterCountries,
  flagUrl,
  getColumnCount,
  getContinents,
} from '../countryUtils';

const make = (
  code: string,
  name: string,
  capital: string | null,
  continent: string,
): CountrySummary => ({
  code,
  name,
  capital,
  emoji: '',
  continent: { code: continent, name: continent === 'AS' ? 'Asia' : 'Europe' },
});

const countries = [
  make('LK', 'Sri Lanka', 'Colombo', 'AS'),
  make('JP', 'Japan', 'Tokyo', 'AS'),
  make('IS', 'Iceland', 'Reykjavík', 'EU'),
  make('AQ', 'Antarctica', null, 'EU'),
];

describe('filterCountries', () => {
  it('returns everything with no query and all continents', () => {
    expect(
      filterCountries(countries, { query: '', continent: ALL_CONTINENTS }),
    ).toHaveLength(4);
  });

  it('matches name or capital, ignoring case and accents', () => {
    const byCapital = filterCountries(countries, {
      query: 'reykjavik',
      continent: ALL_CONTINENTS,
    });
    expect(byCapital.map(c => c.code)).toEqual(['IS']);
    const byName = filterCountries(countries, {
      query: 'LANKA',
      continent: ALL_CONTINENTS,
    });
    expect(byName.map(c => c.code)).toEqual(['LK']);
  });

  it('combines the search with the continent filter', () => {
    expect(
      filterCountries(countries, { query: 'a', continent: 'AS' }).map(
        c => c.code,
      ),
    ).toEqual(['LK', 'JP']);
  });

  it('copes with countries that have no capital', () => {
    expect(
      filterCountries(countries, { query: 'zzz', continent: ALL_CONTINENTS }),
    ).toEqual([]);
  });
});

describe('helpers', () => {
  it('lists unique continents sorted by name', () => {
    expect(getContinents(countries).map(c => c.code)).toEqual(['AS', 'EU']);
  });

  it('picks responsive column counts', () => {
    expect(getColumnCount(375)).toBe(1);
    expect(getColumnCount(768)).toBe(2);
    expect(getColumnCount(1024)).toBe(3);
  });

  it('builds lowercase flag URLs', () => {
    expect(flagUrl('LK')).toBe('https://flagcdn.com/w320/lk.png');
  });
});
