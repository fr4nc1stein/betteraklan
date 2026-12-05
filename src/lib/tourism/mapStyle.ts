// Google-like flat basemap colours for the Explore map. Applied on top of the
// open OpenFreeMap style, so only paint colours change; layers, labels and data
// stay as the style provides them. Layer colours (places, festivals, stays,
// products) are NOT here: they come from layerMeta.ts and stay as they are.
export const GOOGLE_LIKE = {
  land: '#F2F0EA',
  park: '#CFE9C4',
  building: '#E2DED5',
  road: '#FFFFFF',
  roadCase: '#DAD6CC',
  motorway: '#FCD66B',
  motorwayCase: '#E3B94A',
} as const;

/** The slice of a MapLibre map this needs; keeps the helper testable. */
export interface PaintableMap {
  getLayer(id: string): unknown;
  setPaintProperty(id: string, name: string, value: unknown): void;
}

const FILL: [string, string][] = [
  ['park', GOOGLE_LIKE.park],
  ['landcover_wood', GOOGLE_LIKE.park],
  ['building', GOOGLE_LIKE.building],
];

const LINE: [string, string][] = [
  ['highway_minor', GOOGLE_LIKE.road],
  ['highway_major_inner', GOOGLE_LIKE.road],
  ['highway_major_subtle', GOOGLE_LIKE.road],
  ['highway_major_casing', GOOGLE_LIKE.roadCase],
  ['highway_motorway_inner', GOOGLE_LIKE.motorway],
  ['highway_motorway_subtle', GOOGLE_LIKE.motorway],
  ['highway_motorway_casing', GOOGLE_LIKE.motorwayCase],
];

/** Repaints the basemap in the Google-like palette. Missing layers are skipped. */
export function applyGoogleLike(map: PaintableMap): void {
  const set = (id: string, prop: string, value: string) => {
    if (map.getLayer(id)) map.setPaintProperty(id, prop, value);
  };
  set('background', 'background-color', GOOGLE_LIKE.land);
  for (const [id, color] of FILL) set(id, 'fill-color', color);
  for (const [id, color] of LINE) set(id, 'line-color', color);
}
