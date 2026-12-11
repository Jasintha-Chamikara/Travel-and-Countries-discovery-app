import { createApi } from '@reduxjs/toolkit/query/react';
import { graphqlBaseQuery } from '../../../services/graphqlBaseQuery';
import type { CountryDetails, CountrySummary } from '../types';

export const COUNTRIES_API_URL = 'https://countries.trevorblades.com/graphql';

const COUNTRIES_QUERY = `
  query Countries {
    countries {
      code
      name
      capital
      emoji
      continent { code name }
    }
  }
`;

const COUNTRY_QUERY = `
  query Country($code: ID!) {
    country(code: $code) {
      code
      name
      native
      capital
      emoji
      phone
      currencies
      continent { code name }
      languages { code name native }
      subdivisions { code name }
    }
  }
`;

export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: graphqlBaseQuery(COUNTRIES_API_URL),
  keepUnusedDataFor: 300,
  endpoints: builder => ({
    getCountries: builder.query<CountrySummary[], void>({
      query: () => ({ document: COUNTRIES_QUERY }),
      transformResponse: (data: { countries: CountrySummary[] }) =>
        [...data.countries].sort((a, b) => a.name.localeCompare(b.name)),
    }),
    /** Returns null when the code does not match any country. */
    getCountry: builder.query<CountryDetails | null, string>({
      query: code => ({
        document: COUNTRY_QUERY,
        variables: { code: code.toUpperCase() },
      }),
      transformResponse: (data: { country: CountryDetails | null }) =>
        data.country,
    }),
  }),
});

export const { useGetCountriesQuery, useGetCountryQuery } = countriesApi;
