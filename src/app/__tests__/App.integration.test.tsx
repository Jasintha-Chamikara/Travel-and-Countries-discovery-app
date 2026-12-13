/**
 * End-to-end style tests of the whole app in Jest: real store, navigation,
 * screens and RTK Query, with only the network and native storage faked.
 */
import React from 'react';
import { Alert, Linking, Share } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { AppRoot } from '../App';
import { AppStore, createAppStore } from '../store';
import { authApi } from '../../features/auth/api/authApi';
import { countriesApi } from '../../features/countries/api/countriesApi';
import { StorageKeys } from '../../services/storage';

// ---------------------------------------------------------------------------
// Fake backend (shapes copied from real DummyJSON / Countries GraphQL replies)
// ---------------------------------------------------------------------------
const EMILY = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

const COUNTRIES = [
  {
    code: 'JP',
    name: 'Japan',
    capital: 'Tokyo',
    emoji: '🇯🇵',
    continent: { code: 'AS', name: 'Asia' },
  },
  {
    code: 'LK',
    name: 'Sri Lanka',
    capital: 'Colombo',
    emoji: '🇱🇰',
    continent: { code: 'AS', name: 'Asia' },
  },
  {
    code: 'IS',
    name: 'Iceland',
    capital: 'Reykjavik',
    emoji: '🇮🇸',
    continent: { code: 'EU', name: 'Europe' },
  },
];

const details = (code: string) => {
  const base = COUNTRIES.find(c => c.code === code);
  return base
    ? {
        ...base,
        native: base.name,
        phone: '94',
        currencies: ['LKR', ''],
        languages: [{ code: 'si', name: 'Sinhalese', native: 'සිංහල' }],
        subdivisions: [{ code: `${code}-1`, name: 'Western Province' }],
      }
    : null;
};

type Reply = { status: number; body: unknown };
const server = {
  meStatus: 200,
  refreshStatus: 200,
  countriesFailuresLeft: 0,
  requests: [] as string[],
};

const json = ({ status, body }: Reply) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

async function handle(input: Request): Promise<Response> {
  const url = input.url;
  const text = input.method === 'GET' ? '' : await input.text();
  const body = text ? JSON.parse(text) : {};
  server.requests.push(`${input.method} ${url}`);

  if (url.endsWith('/auth/login')) {
    return body.username === 'emilys' && body.password === 'emilyspass'
      ? json({
          status: 200,
          body: {
            ...EMILY,
            accessToken: 'access-1',
            refreshToken: 'refresh-1',
          },
        })
      : json({ status: 400, body: { message: 'Invalid credentials' } });
  }
  if (url.endsWith('/auth/me')) {
    return server.meStatus === 200
      ? json({ status: 200, body: EMILY })
      : json({ status: 401, body: { message: 'Invalid/Expired Token!' } });
  }
  if (url.endsWith('/auth/refresh')) {
    return server.refreshStatus === 200
      ? json({
          status: 200,
          body: { accessToken: 'access-2', refreshToken: 'refresh-2' },
        })
      : json({ status: 401, body: { message: 'Invalid refresh token' } });
  }
  if (url.endsWith('/users/add')) {
    return json({ status: 201, body: { id: 209, ...body } });
  }
  if (url.includes('countries.trevorblades.com')) {
    if (body.variables?.code) {
      return json({
        status: 200,
        body: { data: { country: details(body.variables.code) } },
      });
    }
    if (server.countriesFailuresLeft > 0) {
      server.countriesFailuresLeft -= 1;
      return Promise.reject(new TypeError('Network request failed'));
    }
    return json({ status: 200, body: { data: { countries: COUNTRIES } } });
  }
  return json({ status: 404, body: { message: `Unhandled ${url}` } });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const storage = () =>
  globalThis as unknown as {
    __asyncStorage: Record<string, string>;
    __secureStore: Record<string, string>;
  };

let initialUrl: string | null = null;
let linkListener: ((event: { url: string }) => void) | undefined;

let stores: AppStore[] = [];

/** Launches the app with a brand-new store, like a cold start. */
async function launchApp() {
  const appStore = createAppStore();
  stores.push(appStore);
  await render(<AppRoot appStore={appStore} />);
}

async function signIn() {
  await fireEvent.changeText(
    await screen.findByTestId('login-username'),
    'emilys',
  );
  await fireEvent.changeText(
    screen.getByTestId('login-password'),
    'emilyspass',
  );
  await fireEvent.press(screen.getByTestId('login-submit'));
  await screen.findByText('Where to next, Emily?');
}

beforeEach(() => {
  storage().__asyncStorage = {};
  storage().__secureStore = {};
  server.meStatus = 200;
  server.refreshStatus = 200;
  server.countriesFailuresLeft = 0;
  server.requests = [];
  initialUrl = null;
  linkListener = undefined;

  globalThis.fetch = jest.fn(handle) as unknown as typeof fetch;
  jest
    .spyOn(Linking, 'getInitialURL')
    .mockImplementation(async () => initialUrl);
  jest
    .spyOn(Linking, 'addEventListener')
    .mockImplementation((_type: string, listener: unknown) => {
      linkListener = listener as typeof linkListener;
      return { remove: jest.fn() } as never;
    });
});

afterEach(() => {
  // Clears RTK Query's cache-expiry timers so Jest can exit cleanly.
  stores.forEach(s => {
    s.dispatch(authApi.util.resetApiState());
    s.dispatch(countriesApi.util.resetApiState());
  });
  stores = [];
  jest.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('authentication', () => {
  it('validates the form, rejects bad credentials, then signs in and stores the token securely', async () => {
    await launchApp();
    await screen.findByText('Welcome back');

    await fireEvent.press(screen.getByTestId('login-submit'));
    expect(await screen.findByText('Username is required')).toBeTruthy();
    expect(screen.getByText('Password is required')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('login-username'), 'emilys');
    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'wrongpass',
    );
    await fireEvent.press(screen.getByTestId('login-submit'));
    expect(
      await screen.findByText('Incorrect username or password.'),
    ).toBeTruthy();

    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'emilyspass',
    );
    await fireEvent.press(screen.getByTestId('login-submit'));
    expect(await screen.findByText('Where to next, Emily?')).toBeTruthy();

    // The session is in secure storage and nowhere in AsyncStorage.
    const storedSession =
      storage().__secureStore['com.passport.app.session'];
    expect(storedSession && JSON.parse(storedSession).accessToken).toBe(
      'access-1',
    );
    expect(JSON.stringify(storage().__asyncStorage)).not.toContain('access-1');
  });

  it('simulates registration and returns to login with a notice', async () => {
    await launchApp();
    await fireEvent.press(await screen.findByText('Create an account'));
    await screen.findByText(/Plan your next trip/);
    const createButton = () =>
      screen.getByRole('button', { name: 'Create account' });

    await fireEvent.press(createButton());
    expect(await screen.findByText('First name is required')).toBeTruthy();
    expect(screen.getByText('Email is required')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('First name'), 'Nimal');
    await fireEvent.changeText(screen.getByLabelText('Last name'), 'Perera');
    await fireEvent.changeText(
      screen.getByLabelText('Email'),
      'nimal@example.com',
    );
    await fireEvent.changeText(screen.getByLabelText('Username'), 'nimal_p');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'Travel2026');
    await fireEvent.changeText(
      screen.getByLabelText('Confirm password'),
      'Travel2026',
    );
    await fireEvent.press(createButton());

    expect(await screen.findByText(/Account created for nimal_p/)).toBeTruthy();
    expect(server.requests).toContain('POST https://dummyjson.com/users/add');
  });

  it('signs out, clearing secure storage and returning to login', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
      buttons?.find(b => b.style === 'destructive')?.onPress?.();
    });
    await launchApp();
    await signIn();

    await fireEvent.press(screen.getByText('Profile'));
    expect(await screen.findByText('Emily Johnson')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('logout'));

    expect(await screen.findByText('Welcome back')).toBeTruthy();
    expect(storage().__secureStore['com.passport.app.session']).toBeUndefined();
  });
});

describe('home, details and favourites', () => {
  it('lists, searches and filters countries with an empty state', async () => {
    await launchApp();
    await signIn();

    expect(await screen.findByText('Sri Lanka')).toBeTruthy();
    expect(screen.getByText('3 of 3 countries')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('country-search'), 'zzz');
    expect(await screen.findByText('No matches')).toBeTruthy();
    await fireEvent.press(screen.getByText('Clear filters'));
    expect(await screen.findByText('Japan')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Filter by Europe'));
    expect(await screen.findByText('1 of 3 countries')).toBeTruthy();
    expect(screen.queryByText('Japan')).toBeNull();
  });

  it('shows an error with a working retry', async () => {
    server.countriesFailuresLeft = 1;
    await launchApp();
    await signIn();

    expect(await screen.findByText(/No internet connection/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Try again'));
    expect(await screen.findByText('Sri Lanka')).toBeTruthy();
  });

  it('opens details by ID, favourites it, shares a deep link, and keeps the favourite after a restart', async () => {
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({
        action: Share.sharedAction,
        activityType: undefined,
      });
    await launchApp();
    await signIn();

    await fireEvent.press(await screen.findByTestId('country-card-LK'));
    expect(await screen.findByText('Sri Lanka 🇱🇰')).toBeTruthy();
    expect(screen.getByText('Sinhalese (සිංහල)')).toBeTruthy();
    expect(screen.getByText('LKR')).toBeTruthy(); // empty currency filtered out
    expect(screen.getByText('+94')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('details-favourite'));
    expect(await screen.findByText('Saved')).toBeTruthy();
    await waitFor(() =>
      expect(storage().__asyncStorage[StorageKeys.favourites]).toContain(
        '"LK"',
      ),
    );

    await fireEvent.press(screen.getByTestId('details-share'));
    expect(share).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(share.mock.calls[0][0])).toContain(
      'exp://127.0.0.1:8081/--/country/LK',
    );

    // Restart: new store, same disk and secure storage.
    await screen.unmount();
    await launchApp();
    expect(await screen.findByText('Where to next, Emily?')).toBeTruthy();
    await fireEvent.press(screen.getByText('Favourites'));
    expect(await screen.findByTestId('country-card-LK')).toBeTruthy();
    expect(screen.getByText(/1 saved country/)).toBeTruthy();

    // Remove from the Favourites tab.
    await fireEvent.press(screen.getByTestId('favourite-toggle-LK'));
    expect(await screen.findByText('No favourites yet')).toBeTruthy();
  });

  it('toggles favourites from the list card', async () => {
    await launchApp();
    await signIn();
    const toggle = await screen.findByTestId('favourite-toggle-JP');
    await fireEvent.press(toggle);
    await waitFor(() =>
      expect(storage().__asyncStorage[StorageKeys.favourites]).toContain(
        '"JP"',
      ),
    );
    await fireEvent.press(toggle);
    await waitFor(() =>
      expect(storage().__asyncStorage[StorageKeys.favourites]).toBe('[]'),
    );
  });
});

describe('twist: deep links', () => {
  it('cold start from passport://country/JP opens Japan directly', async () => {
    await launchApp();
    await signIn();
    await screen.unmount();

    initialUrl = 'passport://country/jp';
    await launchApp();
    expect(await screen.findByText('Japan 🇯🇵')).toBeTruthy();
    expect(screen.getByTestId('country-details')).toBeTruthy();
  });

  it('a link received while the app is running navigates to details', async () => {
    await launchApp();
    await signIn();
    await waitFor(() => expect(linkListener).toBeDefined());

    await act(async () => {
      linkListener?.({ url: 'passport://country/IS' });
    });
    expect(await screen.findByText('Iceland 🇮🇸')).toBeTruthy();
  });

  it('a link opened while signed out is shown right after sign-in', async () => {
    initialUrl = 'passport://country/LK';
    await launchApp();
    await screen.findByText('Welcome back');
    await fireEvent.changeText(screen.getByTestId('login-username'), 'emilys');
    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'emilyspass',
    );
    await fireEvent.press(screen.getByTestId('login-submit'));
    expect(await screen.findByText('Sri Lanka 🇱🇰')).toBeTruthy();
  });

  it('shows "Country not found" for unknown or malformed codes', async () => {
    await launchApp();
    await signIn();
    await screen.unmount();

    initialUrl = 'passport://country/ZZ';
    await launchApp();
    expect(await screen.findByText('Country not found')).toBeTruthy();
    await screen.unmount();

    initialUrl = 'passport://country/LKA';
    await launchApp();
    expect(
      await screen.findByText('"LKA" is not a valid country code.'),
    ).toBeTruthy();
  });
});

describe('session restore and theme', () => {
  it('refreshes an expired token on launch', async () => {
    await launchApp();
    await signIn();
    await screen.unmount();

    server.meStatus = 401;
    await launchApp();
    await screen.findByText('Where to next, Emily?');
    await waitFor(() => {
      const storedSession =
        storage().__secureStore['com.passport.app.session'];
      expect(storedSession && JSON.parse(storedSession).accessToken).toBe(
        'access-2',
      );
    });
  });

  it('signs out when the token cannot be refreshed', async () => {
    await launchApp();
    await signIn();
    await screen.unmount();

    server.meStatus = 401;
    server.refreshStatus = 401;
    await launchApp();
    expect(await screen.findByText('Welcome back')).toBeTruthy();
    expect(storage().__secureStore['com.passport.app.session']).toBeUndefined();
  });

  it('remembers the dark mode choice after a restart', async () => {
    await launchApp();
    await signIn();
    await fireEvent.press(screen.getByText('Profile'));
    const toggle = await screen.findByTestId('dark-mode-toggle');
    expect(toggle.props.value).toBe(false);

    await fireEvent(toggle, 'valueChange', true);
    await waitFor(() =>
      expect(storage().__asyncStorage[StorageKeys.theme]).toBe('"dark"'),
    );
    await screen.unmount();

    await launchApp();
    await fireEvent.press(await screen.findByText('Profile'));
    expect((await screen.findByTestId('dark-mode-toggle')).props.value).toBe(
      true,
    );
  });
});
