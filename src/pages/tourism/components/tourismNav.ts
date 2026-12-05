// Visit Aklan navigation: which tabs exist, where they go, and which one is
// active for a URL. Pure, so it can be tested without rendering.

export type TabId =
  | 'overview'
  | 'things'
  | 'festivals'
  | 'stay'
  | 'towns'
  | 'map';

/** A tab is a link, or (towns, stay) a button that opens a panel. */
export interface Tab {
  id: TabId;
  label: string;
  to?: string;
}

export const TABS: Tab[] = [
  { id: 'overview', label: 'Overview', to: '/tourism' },
  {
    id: 'things',
    label: 'Things to do',
    to: '/tourism/explore?layer=place&view=list',
  },
  {
    id: 'festivals',
    label: 'Festivals',
    to: '/tourism/explore?layer=event&view=list',
  },
  { id: 'stay', label: 'Where to stay' },
  { id: 'towns', label: 'Towns' },
  { id: 'map', label: 'Map', to: '/tourism/explore?view=map' },
];

/** Where to stay: the two existing accommodation pages, plus stays on the map. */
export const STAY_LINKS = [
  { label: 'Boracay', to: '/tourism/accommodations/boracay' },
  { label: 'Aklan Mainland', to: '/tourism/accommodations/mainland' },
  { label: 'All stays on the map', to: '/tourism/explore?layer=stay&view=map' },
];

/**
 * Phone bottom bar, the only tourism navigation below md (the tab row hides).
 * Stay opens the Where to stay links; My trip opens the trip tray.
 */
export type BottomId = 'explore' | 'places' | 'stay' | 'trip';
export interface BottomItem {
  id: BottomId;
  label: string;
  /** A link; items without one are buttons. */
  to?: string;
}
export const BOTTOM_ITEMS: BottomItem[] = [
  { id: 'explore', label: 'Explore', to: '/tourism/explore?view=map' },
  {
    id: 'places',
    label: 'Places',
    to: '/tourism/explore?layer=place&view=list',
  },
  { id: 'stay', label: 'Stay' },
  { id: 'trip', label: 'My trip' },
];

/** Explore listens for this to open the trip tray (the bar's My trip). */
export const OPEN_TRIP_EVENT = 'tourism:open-trip';

/** The bottom bar item that matches a URL, or null when none does. */
export function activeBottom(
  pathname: string,
  search: string
): BottomId | null {
  const tab = activeTab(pathname, search);
  if (tab === 'stay') return 'stay';
  if (tab === 'things') return 'places';
  if (tab === 'map' || tab === 'festivals') return 'explore';
  return null;
}

/** The tab that matches a URL, or null when none does. */
export function activeTab(pathname: string, search: string): TabId | null {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/tourism') return 'overview';
  if (path.startsWith('/tourism/accommodations')) return 'stay';
  if (path === '/tourism/explore') {
    const layer = new URLSearchParams(search).get('layer');
    if (layer === 'place') return 'things';
    if (layer === 'event') return 'festivals';
    if (layer === 'stay') return 'stay';
    return 'map';
  }
  if (/^\/tourism\/[^/]+$/.test(path)) return 'towns';
  return null;
}

/** The phone bottom bar shows on every tourism page, Explore included. */
export const showBottomBar = (pathname: string) =>
  /^\/tourism(\/|$)/.test(pathname);

/**
 * Overview hero category chips. The data has no category field and Explore's
 * search takes one term, so each chip is the strongest single term (or a layer):
 * beach 31 records, falls 35, cave 23, heritage 5, festivals 36, products 53.
 */
export const HERO_CHIPS = [
  { label: 'Beaches', to: '/tourism/explore?q=beach&view=list' },
  { label: 'Waterfalls and springs', to: '/tourism/explore?q=falls&view=list' },
  { label: 'Caves and hills', to: '/tourism/explore?q=cave&view=list' },
  { label: 'Festivals', to: '/tourism/explore?layer=event&view=list' },
  { label: 'Heritage', to: '/tourism/explore?q=heritage&view=list' },
  {
    label: 'Food and products',
    to: '/tourism/explore?layer=product&view=list',
  },
] as const;

/** A link into the Explore map, e.g. one town, one record, or one month. */
export function exploreHref(p: {
  town?: string;
  sel?: string;
  layer?: 'place' | 'event' | 'stay' | 'product';
  from?: string;
  to?: string;
  view?: 'map' | 'list';
}): string {
  const q = new URLSearchParams();
  for (const k of ['layer', 'town', 'from', 'to', 'sel'] as const) {
    const v = p[k];
    if (v) q.set(k, v);
  }
  q.set('view', p.view ?? 'map');
  return `/tourism/explore?${q}`;
}
