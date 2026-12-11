export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/** What is persisted in the Keychain / Keystore. */
export interface StoredSession extends AuthTokens {
  user: AuthUser;
}

export interface LoginRequest {
  username: string;
  password: string;
}

/** DummyJSON POST /auth/login response. */
export type LoginResponse = AuthUser & AuthTokens;

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}

/** DummyJSON POST /users/add response (simulated, not persisted). */
export interface RegisterResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
}
