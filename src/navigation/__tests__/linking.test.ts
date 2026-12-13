import { getStateFromPath } from '@react-navigation/native';
import { linking } from '../linking';

type AnyState = {
  routes: { name: string; params?: object; state?: AnyState }[];
};

const resolve = (path: string) =>
  getStateFromPath(path, linking.config) as unknown as AnyState | undefined;

describe('linking config', () => {
  it('opens CountryDetails inside the Home tab for country/<code>', () => {
    const state = resolve('country/lk');
    const main = state?.routes[0];
    expect(main?.name).toBe('Main');

    const homeTab = main?.state?.routes[0];
    expect(homeTab?.name).toBe('HomeTab');

    // Countries is inserted underneath so Back works after a cold start.
    const stack = homeTab?.state?.routes.map(r => r.name);
    expect(stack).toEqual(['Countries', 'CountryDetails']);

    const details = homeTab?.state?.routes[1];
    expect(details?.params).toEqual({ code: 'LK' });
  });

  it('maps the favourites path to the Favourites tab', () => {
    const tab = resolve('favourites')?.routes[0].state?.routes[0];
    expect(tab?.name).toBe('FavouritesTab');
  });

  it('uses the passport:// prefix', () => {
    expect(linking.prefixes).toContain('passport://');
  });

  it('includes the active Expo Go URL prefix', () => {
    expect(linking.prefixes).toContain('exp://127.0.0.1:8081/--/');
  });
});
