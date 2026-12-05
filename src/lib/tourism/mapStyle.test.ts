import { describe, expect, it } from 'vitest';

import { applyGoogleLike, GOOGLE_LIKE, type PaintableMap } from './mapStyle';

function fakeMap(layers: string[]) {
  const painted: [string, string, unknown][] = [];
  const map: PaintableMap = {
    getLayer: id => (layers.includes(id) ? {} : undefined),
    setPaintProperty: (id, name, value) => painted.push([id, name, value]),
  };
  return { map, painted };
}

describe('applyGoogleLike', () => {
  it('repaints land, parks and roads that exist', () => {
    const { map, painted } = fakeMap([
      'background',
      'park',
      'highway_minor',
      'highway_motorway_inner',
    ]);
    applyGoogleLike(map);
    expect(painted).toEqual([
      ['background', 'background-color', GOOGLE_LIKE.land],
      ['park', 'fill-color', GOOGLE_LIKE.park],
      ['highway_minor', 'line-color', GOOGLE_LIKE.road],
      ['highway_motorway_inner', 'line-color', GOOGLE_LIKE.motorway],
    ]);
  });

  it('skips layers the style does not have', () => {
    const { map, painted } = fakeMap([]);
    applyGoogleLike(map);
    expect(painted).toEqual([]);
  });
});
