# Passport: explore countries, build a travel wishlist

IN3210 Mobile Applications Development, Assignment 2.
A React Native (CLI) discovery app: sign in, browse every country in the world, open a country's
details, save favourites, and share a country with a link that opens straight onto its page.

| Index | Domain (last digit **8**) | Twist (second-last digit **3**) | Bonus |
| --- | --- | --- | --- |
| 234038K | Travel & Countries | Share & deep link | Dark mode toggle, remembered after restart |

## Screenshots

| Login | Home | Details | Favourites | Share & deep link | Dark mode |
| --- | --- | --- | --- | --- | --- |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Details](docs/screenshots/details.png) | ![Favourites](docs/screenshots/favourites.png) | ![Share](docs/screenshots/share.png) | ![Dark mode](docs/screenshots/dark.png) |

## Features

- **Authentication**: login and registration with react-hook-form + Zod validation. Login uses
  DummyJSON `POST /auth/login`. Registration calls `POST /users/add`, which DummyJSON simulates,
  then returns to Login. Tokens live in the **iOS Keychain / Android Keystore** via
  `react-native-keychain`, and logout wipes them. On launch the saved session is restored and checked
  with `GET /auth/me`. An expired token is refreshed once with `POST /auth/refresh`.
- **Navigation**: a separate auth stack (Login, Register) and app tabs (Explore, Favourites,
  Profile). The Explore and Favourites tabs each have their own stack that leads to Details. All
  route params are typed (`src/navigation/types.ts`).
- **Home (Explore)**: 250 countries shown as cards (flag image, name, capital and continent),
  with search, continent filter chips, pull-to-refresh, and loading, error (retry) and empty
  (clear filters) states. The grid is responsive: 1, 2 or 3 columns depending on screen width.
- **Details**: receives only `{ code }`, loads its own data (languages, currencies, calling code,
  regions…), and has a favourite toggle and a share button.
- **Favourites**: add or remove from the list cards or from Details. Favourites persist in
  AsyncStorage across restarts and show as a badge on the tab.
- **Twist: Share & deep link**: Share opens the native share sheet with
  `passport://country/<code>`. Opening that link launches the app directly on that country's
  details screen, whether the app was closed or already running. If the user is signed out, the
  link opens right after they sign in.
- **Bonus: Dark mode**: a toggle on the Profile tab. The choice is saved and restored on launch.
  The default follows the system setting.

Demo account (a DummyJSON test user): **`emilys` / `emilyspass`**. Tap the hint on the login
screen to fill it in.

## Setup

Prerequisites: Node 22.11+, JDK 17–21, Android Studio (SDK + an emulator), and for iOS, Xcode +
CocoaPods. See the official [environment setup guide](https://reactnative.dev/docs/set-up-your-environment).

```sh
npm install

# iOS only
cd ios && bundle install && bundle exec pod install && cd ..

npm start            # Metro bundler
npm run android      # in a second terminal
npm run ios
```

### Trying the deep link

```sh
# Android emulator / device
adb shell am start -W -a android.intent.action.VIEW -d "passport://country/LK" com.passport.app

# iOS simulator
xcrun simctl openurl booted "passport://country/LK"
```

Or press **Share** on a country, send the message to yourself, and tap the link.

### Quality checks

```sh
npm run lint         # ESLint (0 errors)
npm run typecheck    # tsc --noEmit
npm test             # Jest unit tests
maestro test .maestro/login.yaml       # E2E: validation + login
maestro test .maestro/deep-link.yaml   # E2E: deep link + favourite survives restart
```

## Architecture

```
src/
├── app/                 # App root, store, typed hooks, bootstrap, persistence listener
├── navigation/          # Root/auth navigator, tabs, stacks, typed params, linking config
├── features/
│   ├── auth/            # authApi (RTK Query), authSlice (thunks), Keychain storage,
│   │                    #   Zod schemas, Login/Register screens, form components
│   ├── countries/       # countriesApi (RTK Query, GraphQL), types, utils, card/search,
│   │                    #   Countries (Home) + CountryDetails screens
│   ├── favourites/      # favouritesSlice + Favourites screen
│   ├── share/           # deep-link builder/parser + native share helper (the twist)
│   └── profile/         # Profile screen: user info, dark mode toggle, sign out
├── components/          # Shared UI: AppButton, IconButton, TextField, Chip, Icon, StateView
├── services/            # AsyncStorage wrapper, GraphQL base query, error mapping
└── theme/               # Design tokens, theme slice, useTheme hook
```

The layers are kept apart:

- **API layer**: `features/*/api` (RTK Query). Screens never call `fetch` directly.
- **State**: Redux Toolkit slices plus RTK Query caches. Side effects that touch device storage
  live in thunks (`authSlice.ts`, `app/bootstrap.ts`) and in a listener middleware
  (`app/persistence.ts`).
- **UI**: screens read state through typed hooks. Presentational components (for example
  `CountryCard`) receive data and callbacks through props and don't touch the store.

### Data flow on launch

1. `App` dispatches `bootstrapApp`, which reads the theme and favourites from AsyncStorage and the
   session from the Keychain.
2. While that runs, a splash screen shows. `NavigationContainer` mounts only once the auth status
   is known, so an incoming deep link resolves against the right navigator tree.
3. If a session exists, `validateSession` calls `/auth/me` in the background (refreshing or
   signing out on 401). Network errors keep the user signed in, so the app still opens offline.

## State management choice

**Redux Toolkit + RTK Query, with `createAsyncThunk` for side effects.**

- **RTK Query** handles server data (the countries list, country details and the DummyJSON auth
  calls). It provides caching, request de-duplication, `isLoading` / `isFetching` / `error` flags
  for the loading, error and empty states, and `refetch` for retry and pull-to-refresh, with no
  hand-written reducers.
- **Thunks** coordinate work that is more than one HTTP call: sign-in has to call the API, write
  to the Keychain, then update state, and bootstrap reads three storage sources. Those steps
  belong in a thunk, not in a component.
- **Slices** hold client state that isn't server data: the auth session, favourites and the theme
  preference.
- **Listener middleware** saves favourites and the theme to AsyncStorage after the actions that
  change them, so reducers stay pure.

## Key decisions

1. **Countries GraphQL API instead of REST Countries.** The suggested REST Countries `v3.1`
   endpoints have been retired, and the new `v5` API needs an API key, with a free tier of 1,000
   requests a month. A key inside a mobile app can be extracted, and a demo could use up the
   quota. [Countries GraphQL API](https://countries.trevorblades.com) is free, needs no key, has
   a per-country query (so Details fetches its own data by ID) and covers the same domain. Flag
   images come from [flagcdn.com](https://flagcdn.com), also free and keyless. The trade-off: no
   population or area data. I integrated GraphQL through a small custom RTK Query base query
   (`services/graphqlBaseQuery.ts`) that also turns GraphQL `errors` into normal RTK Query errors.

2. **RTK Query for fetching, thunks for orchestration.** See the section above. Using both keeps
   server-cache logic declarative while device side effects (the Keychain) stay explicit and
   testable.

3. **The Keychain holds the whole session, as one entry.** The access token, the refresh token
   and the cached profile are stored as a single encrypted Keychain/Keystore item
   (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`). The user's name is then available immediately on restart,
   even offline, and nothing auth-related ever touches AsyncStorage.

4. **How the deep link twist works.** `features/share/deepLink.ts` is the single definition of
   the URL format (`passport://country/<ISO code>`). It builds the link for the share sheet and
   validates incoming codes. `navigation/linking.ts` maps the same path onto
   `Main > HomeTab > CountryDetails`, with `initialRouteName: 'Countries'` so Back works after a
   cold start. The `passport` scheme is registered in `AndroidManifest.xml` (intent filter) and
   `Info.plist` (`CFBundleURLTypes`). The root navigator uses
   `UNSTABLE_routeNamesChangeBehavior="lastUnhandled"`: a link opened while signed out is
   remembered and opened as soon as the user signs in. Invalid or unknown codes show a
   "Country not found" state instead of crashing.

5. **Feature-based folders.** Everything for one feature (API, slice, screens, components,
   tests) lives together under `features/<name>`. Only code shared by several features goes in
   `components`, `services` or `theme`. Each feature can be read, changed and tested on its own.

6. **Favourites store a summary, not just an ID.** The code, name, capital, emoji and continent
   are saved, so the Favourites tab renders instantly after a restart without a network call.
   Details always fetches fresh data from the ID.

## Testing

| Suite | What it covers |
| --- | --- |
| `auth/validation/__tests__/schemas.test.ts` | Login and register validation rules and messages |
| `auth/__tests__/authSlice.test.ts` | Auth reducer transitions; the session is written to the Keychain and cleared on logout |
| `favourites/__tests__/favouritesSlice.test.ts` | Toggle/add/remove, no duplicates, hydration merge |
| `share/__tests__/deepLink.test.ts` | Link building and parsing, invalid links rejected |
| `navigation/__tests__/linking.test.ts` | `country/lk` resolves to the right nested route with typed params |
| `countries/utils/__tests__/countryUtils.test.ts` | Search/filter (accent-insensitive), continents, responsive columns |
| `services/__tests__/errors.test.ts` | User-facing error messages |
| `app/__tests__/App.integration.test.tsx` | Whole app rendered with React Native Testing Library (network and native storage faked): login/register/logout, search, filters, error + retry, details → favourite → share → restart, deep links (cold start, while running, while signed out, invalid codes), token refresh, dark mode persistence |
| `.maestro/*.yaml` | E2E: login validation and success; deep link → favourite → restart → still saved |

## Libraries

| Area | Library | Where |
| --- | --- | --- |
| Navigation | `@react-navigation/native`, `native-stack`, `bottom-tabs` | `src/navigation` |
| State + API | `@reduxjs/toolkit` (RTK Query), `react-redux` | `src/app`, `features/*/api`, `*Slice.ts` |
| Forms | `react-hook-form`, `zod`, `@hookform/resolvers` | `features/auth` |
| Secure storage | `react-native-keychain` | `features/auth/services/tokenStorage.ts` |
| Persistence | `@react-native-async-storage/async-storage` | `services/storage.ts`, `app/persistence.ts` |
| Icons | `@react-native-vector-icons/feather` | `components/Icon.tsx` (the only icon component) |
| Testing | Jest, Maestro | `src/**/__tests__`, `.maestro` |
