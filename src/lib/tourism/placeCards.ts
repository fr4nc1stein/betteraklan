// Place cards on the Explore map: which records get a card when zoomed in,
// and where they fit. Pure functions; the map component draws the result.

import images from '@/data/tourism/tourism-images.json';

/** Cards appear at this zoom and closer (records never cluster past 12). */
export const CARD_ZOOM = 13;
/** Most cards on screen at once. */
export const CARD_CAP = 12;
/** Card size in CSS px, pointer included, for layout (measured: one-line name, 72 px photo). */
export const CARD_W = 152;
export const CARD_H = 134;
/** Screens this wide or narrower get the phone layout (below Tailwind md). */
export const PHONE_MAX_WIDTH = 767;
/** Fewer, smaller cards on phones, where the map is small. */
export const CARD_CAP_PHONE = 4;

export interface CardSize {
  /** Card width, pointer included. */
  w: number;
  /** Card height, pointer included (measured with a one-line name). */
  h: number;
  /** Photo or tile height. */
  photo: number;
  /** The same height as a Tailwind class (literal, so Tailwind generates it). */
  photoClass: string;
}
const SIZE: CardSize = {
  w: CARD_W,
  h: CARD_H,
  photo: 72,
  photoClass: 'h-[72px]',
};
const SIZE_PHONE: CardSize = {
  w: 132,
  h: 118,
  photo: 56,
  photoClass: 'h-[56px]',
};

/** How many cards fit a screen of this width. */
export const cardCapFor = (width: number) =>
  width <= PHONE_MAX_WIDTH ? CARD_CAP_PHONE : CARD_CAP;
/** Card size for a screen of this width. */
export const cardSizeFor = (width: number): CardSize =>
  width <= PHONE_MAX_WIDTH ? SIZE_PHONE : SIZE;

/** Gap between the card's pointer and the pin's centre. */
export const CARD_GAP = 12;

export interface CardPhoto {
  src: string;
  alt: string;
  credit: string;
}

type Entry = { recordId: string; src?: string; alt?: string; credit?: string };
const BY_RECORD = new Map(
  (images as Entry[]).map(e => [e.recordId, e] as const)
);

/**
 * The licensed photo for a workbook record, from tourism-images.json, as its
 * 600 px WebP. Null unless the entry has a src, an alt text and a credit.
 */
export function cardPhotoFor(recordId?: string | null): CardPhoto | null {
  const e = recordId ? BY_RECORD.get(recordId) : undefined;
  if (!e?.src || !e.alt || !e.credit) return null;
  const src = /^\/tourism\/AKL-\d{3}\.webp$/.test(e.src)
    ? e.src.replace(/\.webp$/, '-600.webp')
    : e.src;
  return { src, alt: e.alt, credit: e.credit };
}

/**
 * The photo a record's card shows: its licensed photo when there is one,
 * otherwise the record's own image (the demo cover images in
 * municipalities.json, owner's decision 2026-12-02). Many of those have no
 * established reuse rights, as their credits say; the credit is always shown.
 * Either way, only an image with a src, an alt text and a credit is used.
 */
export function recordPhoto(rec: {
  recordId?: string | null;
  image?: { src?: string; alt?: string; credit?: string } | null;
}): CardPhoto | null {
  const licensed = cardPhotoFor(rec.recordId);
  if (licensed) return licensed;
  const i = rec.image;
  return i?.src && i.alt && i.credit
    ? { src: i.src, alt: i.alt, credit: i.credit }
    : null;
}

export interface CardCandidate {
  id: string;
  lat: number;
  lon: number;
  photo?: CardPhoto | null;
}

export interface PickOptions {
  zoom: number;
  /** View bounds as [[west, south], [east, north]]. */
  bounds: [[number, number], [number, number]];
  center: { lat: number; lon: number };
  selectedId?: string | null;
  cardZoom?: number;
  cap?: number;
}

/**
 * Which of the given pins get a card, best first: the selected record (always,
 * when it is in view), then records with a photo, then the nearest to the map
 * centre. Only pins inside the view are considered, and only the pins passed
 * in: callers pass the same filtered list the map draws, never the full data.
 */
export function pickPlaceCards<T extends CardCandidate>(
  pins: T[],
  {
    zoom,
    bounds: [[w, s], [e, n]],
    center,
    selectedId = null,
    cardZoom = CARD_ZOOM,
    cap = CARD_CAP,
  }: PickOptions
): T[] {
  if (zoom < cardZoom || cap <= 0) return [];
  const inView = pins.filter(
    p => p.lat >= s && p.lat <= n && p.lon >= w && p.lon <= e
  );
  // Equirectangular distance is enough to rank pins within one view.
  const k = Math.cos((center.lat * Math.PI) / 180);
  const dist = (p: T) =>
    ((p.lon - center.lon) * k) ** 2 + (p.lat - center.lat) ** 2;
  const selected = inView.find(p => p.id === selectedId);
  const rest = inView
    .filter(p => p !== selected)
    .sort(
      (a, b) =>
        Number(!!b.photo) - Number(!!a.photo) ||
        dist(a) - dist(b) ||
        a.id.localeCompare(b.id)
    );
  return [...(selected ? [selected] : []), ...rest].slice(0, cap);
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const boxesOverlap = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Keeps cards, in priority order, that sit wholly inside `area`, clear of the
 * map's own controls (`blocked`) and of every card already kept. Returns the
 * kept items top to bottom, then left to right, for a sensible tab order.
 */
export function layoutCards<T>(
  items: { item: T; box: Box }[],
  area: Box,
  blocked: Box[]
): T[] {
  const kept: { item: T; box: Box }[] = [];
  for (const c of items) {
    const { x, y, w, h } = c.box;
    const inside =
      x >= area.x &&
      y >= area.y &&
      x + w <= area.x + area.w &&
      y + h <= area.y + area.h;
    if (!inside) continue;
    if (blocked.some(b => boxesOverlap(c.box, b))) continue;
    if (kept.some(k => boxesOverlap(c.box, k.box))) continue;
    kept.push(c);
  }
  return kept
    .sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x)
    .map(k => k.item);
}
