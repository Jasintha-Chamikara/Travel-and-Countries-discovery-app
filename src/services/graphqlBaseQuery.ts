import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import type { BaseQueryFn, FetchBaseQueryError } from '@reduxjs/toolkit/query';

export interface GraphQLRequest {
  document: string;
  variables?: Record<string, unknown>;
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string }[];
}

/**
 * RTK Query base query for GraphQL endpoints. It POSTs the document and
 * turns GraphQL-level `errors` into a regular RTK Query error.
 */
export const graphqlBaseQuery = (
  url: string,
): BaseQueryFn<GraphQLRequest, unknown, FetchBaseQueryError> => {
  const rawBaseQuery = fetchBaseQuery({ baseUrl: url, timeout: 15000 });

  return async ({ document, variables }, api, extraOptions) => {
    const result = await rawBaseQuery(
      { url: '', method: 'POST', body: { query: document, variables } },
      api,
      extraOptions,
    );
    if (result.error) {
      return { error: result.error };
    }
    const body = result.data as GraphQLResponse<unknown>;
    if (body.errors?.length) {
      return {
        error: { status: 'CUSTOM_ERROR', error: body.errors[0].message },
      };
    }
    return { data: body.data };
  };
};
