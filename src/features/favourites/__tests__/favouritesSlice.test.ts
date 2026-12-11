import reducer, {
  favouriteRemoved,
  favouritesHydrated,
  favouriteToggled,
  FavouritesState,
  selectIsFavourite,
} from '../favouritesSlice';
import type { CountrySummary } from '../../countries/types';

const sriLanka: CountrySummary = {
  code: 'LK',
  name: 'Sri Lanka',
  capital: 'Colombo',
  emoji: '🇱🇰',
  continent: { code: 'AS', name: 'Asia' },
};
const japan: CountrySummary = {
  code: 'JP',
  name: 'Japan',
  capital: 'Tokyo',
  emoji: '🇯🇵',
  continent: { code: 'AS', name: 'Asia' },
};

const empty: FavouritesState = { items: [], hydrated: false };

describe('favouritesSlice', () => {
  it('adds a country on first toggle and removes it on the second', () => {
    const added = reducer(empty, favouriteToggled(sriLanka));
    expect(added.items.map(i => i.code)).toEqual(['LK']);
    expect(added.items[0].savedAt).toEqual(expect.any(Number));

    const removed = reducer(added, favouriteToggled(sriLanka));
    expect(removed.items).toHaveLength(0);
  });

  it('keeps the newest favourite first and never duplicates', () => {
    let state = reducer(empty, favouriteToggled(sriLanka));
    state = reducer(state, favouriteToggled(japan));
    expect(state.items.map(i => i.code)).toEqual(['JP', 'LK']);
    expect(new Set(state.items.map(i => i.code)).size).toBe(state.items.length);
  });

  it('only stores the summary fields, not extra detail data', () => {
    const detailed = {
      ...sriLanka,
      languages: [{ code: 'si', name: 'Sinhala', native: '' }],
    };
    const state = reducer(empty, favouriteToggled(detailed));
    expect(Object.keys(state.items[0]).sort()).toEqual(
      ['capital', 'code', 'continent', 'emoji', 'name', 'savedAt'].sort(),
    );
  });

  it('removes by code', () => {
    const state = reducer(
      reducer(empty, favouriteToggled(japan)),
      favouriteRemoved('JP'),
    );
    expect(state.items).toEqual([]);
  });

  it('hydrates from storage without dropping favourites added meanwhile', () => {
    const live = reducer(empty, favouriteToggled(japan));
    const stored = [
      { ...sriLanka, savedAt: 1 },
      { ...japan, savedAt: 2 },
    ];
    const state = reducer(live, favouritesHydrated(stored));
    expect(state.hydrated).toBe(true);
    expect(state.items.map(i => i.code)).toEqual(['JP', 'LK']);
  });

  it('selectIsFavourite reflects state', () => {
    const state = { favourites: reducer(empty, favouriteToggled(sriLanka)) };
    expect(selectIsFavourite(state, 'LK')).toBe(true);
    expect(selectIsFavourite(state, 'JP')).toBe(false);
  });
});
