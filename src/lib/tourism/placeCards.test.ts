import { describe, expect, it } from 'vitest';

import images from '@/data/tourism/tourism-images.json';

import { ALL_RECORDS } from '@/pages/tourism/components/tourismData';

import { filterRecords } from './explore';
import {
  CARD_CAP,
  CARD_ZOOM,
  boxesOverlap,
  cardPhotoFor,
  layoutCards,
  pickPlaceCards,
  recordPhoto,
  type CardCandidate,
} from './placeCards';

// A view around Batan town centre.
const VIEW = {
  bounds: [
    [122.3, 11.5],
    [122.5, 11.7],
  ] as [[number, number], [number, number]],
  center: { lat: 11.6, lon: 122.4 },
};
const pin = (id: string, lat: number, lon: number, photo = false) => ({
  id,
  lat,
  lon,
  photo: photo ? { src: `/x/${id}.webp`, alt: id, credit: 'c' } : null,
});
const many = (n: number) =>
  Array.from({ length: n }, (_, i) =>
    pin(`p${String(i).padStart(2, '0')}`, 11.6 + i * 0.001, 122.4)
  );

describe('cardPhotoFor: licensed photos only', () => {
  it('returns the 600 px WebP for records in tourism-images.json', () => {
    for (const id of ['AKL-036', 'AKL-045', 'AKL-195']) {
      const p = cardPhotoFor(id)!;
      expect(p.src).toBe(`/tourism/${id}-600.webp`);
      expect(p.alt).toBeTruthy();
      expect(p.credit).toMatch(/CC BY|public domain/i);
    }
  });

  it('returns null when there is no entry, or no record id', () => {
    expect(cardPhotoFor('AKL-002')).toBeNull();
    expect(cardPhotoFor(undefined)).toBeNull();
    expect(cardPhotoFor(null)).toBeNull();
  });

  it('every manifest entry it returns has src, alt and credit', () => {
    for (const e of images) {
      const p = cardPhotoFor(e.recordId);
      if (p) expect([p.src, p.alt, p.credit].every(Boolean)).toBe(true);
    }
  });
});

describe('pickPlaceCards', () => {
  it('returns no cards below the card zoom', () => {
    expect(
      pickPlaceCards(many(5), { ...VIEW, zoom: CARD_ZOOM - 0.01 })
    ).toEqual([]);
    expect(pickPlaceCards(many(5), { ...VIEW, zoom: CARD_ZOOM })).toHaveLength(
      5
    );
  });

  it('respects the cap', () => {
    expect(pickPlaceCards(many(40), { ...VIEW, zoom: 15 })).toHaveLength(
      CARD_CAP
    );
    expect(
      pickPlaceCards(many(40), { ...VIEW, zoom: 15, cap: 3 })
    ).toHaveLength(3);
  });

  it('always includes the selected record, first, even past the cap', () => {
    const pins = many(40);
    const far = pins[39];
    const out = pickPlaceCards(pins, {
      ...VIEW,
      zoom: 15,
      selectedId: far.id,
    });
    expect(out[0]).toBe(far);
    expect(out).toHaveLength(CARD_CAP);
  });

  it('puts records with a photo ahead of nearer ones without', () => {
    const near = pin('near', 11.6, 122.4);
    const photo = pin('photo', 11.69, 122.49, true);
    const out = pickPlaceCards([near, photo], { ...VIEW, zoom: 14, cap: 1 });
    expect(out.map(p => p.id)).toEqual(['photo']);
  });

  it('then ranks by distance from the centre', () => {
    const out = pickPlaceCards(
      [pin('b', 11.65, 122.4), pin('a', 11.61, 122.4), pin('c', 11.69, 122.4)],
      { ...VIEW, zoom: 14 }
    );
    expect(out.map(p => p.id)).toEqual(['a', 'b', 'c']);
  });

  it('gives records without a photo a card too (the fallback tile)', () => {
    const out = pickPlaceCards([pin('plain', 11.6, 122.4)], {
      ...VIEW,
      zoom: 14,
    });
    expect(out).toHaveLength(1);
    expect(out[0].photo).toBeNull();
  });

  it('ignores pins outside the view', () => {
    expect(
      pickPlaceCards([pin('out', 12.0, 122.4)], { ...VIEW, zoom: 14 })
    ).toEqual([]);
  });

  it('never shows a record the filters removed (real data)', () => {
    // Only stays in Malay: no place, festival or product may get a card.
    const shown = filterRecords(ALL_RECORDS, {
      q: '',
      town: 'malay',
      layer: 'stay',
    });
    const pins: (CardCandidate & { layer: string })[] = shown
      .filter(r => r.lat != null && r.lon != null)
      .map(r => ({
        id: r.id,
        lat: r.lat!,
        lon: r.lon!,
        layer: r.layer,
        photo: cardPhotoFor(r.recordId),
      }));
    const out = pickPlaceCards(pins, {
      zoom: 16,
      bounds: [
        [121.8, 11.8],
        [122.1, 12.1],
      ],
      center: { lat: 11.96, lon: 121.93 },
      cap: 50,
    });
    expect(out.length).toBeGreaterThan(0);
    const ids = new Set(shown.map(r => r.id));
    for (const p of out) {
      expect(ids.has(p.id)).toBe(true);
      expect(p.layer).toBe('stay');
    }
  });
});

describe('layoutCards', () => {
  const area = { x: 0, y: 0, w: 400, h: 400 };
  const box = (x: number, y: number) => ({ x, y, w: 100, h: 100 });

  it('drops cards that overlap a kept card, a control, or leave the map', () => {
    const out = layoutCards(
      [
        { item: 'first', box: box(10, 10) },
        { item: 'overlapsFirst', box: box(50, 50) },
        { item: 'underControl', box: box(290, 290) },
        { item: 'offMap', box: box(350, 10) },
        { item: 'ok', box: box(150, 10) },
      ],
      area,
      [{ x: 300, y: 300, w: 100, h: 100 }]
    );
    expect(out).toEqual(['first', 'ok']);
  });

  it('keeps priority when cards collide, and orders by screen position', () => {
    const out = layoutCards(
      [
        { item: 'low', box: box(10, 200) },
        { item: 'high', box: box(150, 10) },
        { item: 'loses', box: box(160, 20) },
      ],
      area,
      []
    );
    expect(out).toEqual(['high', 'low']);
    expect(boxesOverlap(box(0, 0), box(100, 0))).toBe(false);
  });
});

describe('recordPhoto: licensed first, then the record’s own image', () => {
  const own = { src: '/tourism/x.jpg', alt: 'X, Town', credit: 'Someone' };

  it('prefers the licensed photo when there is one', () => {
    expect(recordPhoto({ recordId: 'AKL-036', image: own })!.src).toBe(
      '/tourism/AKL-036-600.webp'
    );
  });

  it('otherwise uses the record’s own image, with its credit', () => {
    expect(recordPhoto({ recordId: 'AKL-002', image: own })).toEqual(own);
    expect(recordPhoto({ image: own })).toEqual(own);
  });

  it('needs src, alt and credit, or there is no photo (the tile)', () => {
    expect(recordPhoto({ image: { ...own, credit: '' } })).toBeNull();
    expect(recordPhoto({ image: { ...own, alt: '' } })).toBeNull();
    expect(recordPhoto({ image: null })).toBeNull();
    expect(recordPhoto({})).toBeNull();
  });

  it('gives most real records a photo now (real data)', () => {
    const shown = ALL_RECORDS.filter(r => r.layer !== 'stay');
    const n = shown.filter(r => recordPhoto(r)).length;
    expect(n).toBeGreaterThan(100);
    for (const r of shown) {
      const p = recordPhoto(r);
      if (p) expect([p.src, p.alt, p.credit].every(Boolean)).toBe(true);
    }
  });
});
