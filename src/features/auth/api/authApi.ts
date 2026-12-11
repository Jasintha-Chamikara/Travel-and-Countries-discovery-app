import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../../../app/store';
import type {
  AuthTokens,
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '../types';

export const DUMMY_JSON_URL = 'https://dummyjson.com';

/** DummyJSON auth endpoints. The access token is attached from Redux state. */
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: DUMMY_JSON_URL,
    timeout: 15000,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: builder => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: body => ({
        url: '/auth/login',
        method: 'POST',
        body: { ...body, expiresInMins: 60 },
      }),
    }),
    refresh: builder.mutation<AuthTokens, { refreshToken: string }>({
      query: ({ refreshToken }) => ({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken, expiresInMins: 60 },
      }),
    }),
    me: builder.query<AuthUser, void>({
      query: () => '/auth/me',
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: body => ({ url: '/users/add', method: 'POST', body }),
    }),
  }),
});

export const { useRegisterMutation } = authApi;
