import { describe, expect, it } from 'vitest';

import {
  activeBottom,
  activeTab,
  BOTTOM_ITEMS,
  exploreHref,
  showBottomBar,
  STAY_LINKS,
  TABS,
} from './tourismNav';

import { towns } from '@/data/tourism/towns';

import { allStays } from '../accommodations/components/stayData';
import { BY_ID, KNOWN_IDS } from './tourismData';

describe('tourism tabs', () => {
  it('has the six tabs in order', () => {
    expect(TABS.map(t => t.label)).toEqual([
      'Overview',
      'Things to do',
      'Festivals',
      'Where to stay',
      'Towns',
      'Map',
    ]);
  });

  it.each([
    ['/tourism', '', 'overview'],
    ['/tourism/', '', 'overview'],
    ['/tourism/explore', '?layer=place&view=list', 'things'],
    ['/tourism/explore', '?layer=event', 'festivals'],
    ['/tourism/explore', '?layer=stay', 'stay'],
    ['/tourism/explore', '?town=kalibo&view=map', 'map'],
    ['/tourism/explore', '', 'map'],
    ['/tourism/accommodations/boracay', '', 'stay'],
    ['/tourism/accommodations/mainland', '', 'stay'],
    ['/tourism/kalibo', '', 'towns'],
    ['/government', '', null],
  ])('%s%s is %s', (path, search, tab) => {
    expect(activeTab(path, search)).toBe(tab);
  });

  it('links only to existing tourism URLs and keeps both stay pages reachable', () => {
    const links = [
      ...TABS.flatMap(t => (t.to ? [t.to] : [])),
      ...STAY_LINKS.map(s => s.to),
    ];
    for (const to of links)
      expect(to).toMatch(
        /^\/tourism(\/explore(\?.*)?|\/accommodations\/(boracay|mainland))?$/
      );
    expect(STAY_LINKS.map(s => s.to)).toEqual(
      expect.arrayContaining([
        '/tourism/accommodations/boracay',
        '/tourism/accommodations/mainland',
      ])
    );
  });

  // Changed with the map-first phone Explore: the bar is the only phone
  // navigation, shows on Explore too, and holds Explore, Places, Stay, My trip.
  it('bottom bar: Explore, Places, Stay, My trip, on every tourism page', () => {
    expect(BOTTOM_ITEMS.map(i => i.label)).toEqual([
      'Explore',
      'Places',
      'Stay',
      'My trip',
    ]);
    // The links go to existing tab URLs; Stay and My trip are buttons.
    for (const i of BOTTOM_ITEMS.filter(i => i.to))
      expect(TABS.map(t => t.to)).toContain(i.to);
    expect(BOTTOM_ITEMS.filter(i => !i.to).map(i => i.id)).toEqual([
      'stay',
      'trip',
    ]);
    expect(showBottomBar('/tourism/explore')).toBe(true);
    expect(showBottomBar('/tourism/kalibo')).toBe(true);
    expect(showBottomBar('/tourism')).toBe(true);
    expect(showBottomBar('/services')).toBe(false);
  });

  it('bottom bar highlights the matching item', () => {
    expect(activeBottom('/tourism/explore', '?view=map')).toBe('explore');
    expect(activeBottom('/tourism/explore', '?layer=event')).toBe('explore');
    expect(activeBottom('/tourism/explore', '?layer=place')).toBe('places');
    expect(activeBottom('/tourism/explore', '?layer=stay')).toBe('stay');
    expect(activeBottom('/tourism/accommodations/boracay', '')).toBe('stay');
    expect(activeBottom('/tourism', '')).toBeNull();
    expect(activeBottom('/tourism/kalibo', '')).toBeNull();
  });
});

describe('exploreHref', () => {
  it('builds an Explore link and defaults to the map view', () => {
    expect(exploreHref({ town: 'batan', sel: 'place-batan-5' })).toBe(
      '/tourism/explore?town=batan&sel=place-batan-5&view=map'
    );
    expect(
      exploreHref({ layer: 'event', from: '2027-01-01', to: '2027-01-31' })
    ).toBe(
      '/tourism/explore?layer=event&from=2027-01-01&to=2027-01-31&view=map'
    );
  });

  it('points every town spot, festival and stay at a record Explore has', () => {
    const missing = [
      ...towns.flatMap(t => [...t.spots, ...t.festivals]).map(r => r.mapId),
      ...allStays.map(s => `stay-${s.id}`),
    ].filter(id => id && !KNOWN_IDS.has(id));
    expect(missing).toEqual([]);
    // A spot's record is in the same town, not just any valid id
    for (const t of towns)
      for (const s of t.spots)
        if (s.mapId) expect(BY_ID.get(s.mapId)?.town).toBe(t.slug);
  });
});
