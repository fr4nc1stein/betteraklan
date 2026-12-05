import { useEffect, useRef, useState } from 'react';

import maplibregl, {
  type GeoJSONSource,
  type LngLatBoundsLike,
  type Map as MLMap,
} from 'maplibre-gl';

import 'maplibre-gl/dist/maplibre-gl.css';

import { aklanHour, skyWash } from '@/lib/tourism/atmosphere';
import { applyGoogleLike } from '@/lib/tourism/mapStyle';
import {
  type Box,
  CARD_GAP,
  CARD_ZOOM,
  type CardPhoto,
  cardCapFor,
  cardSizeFor,
  layoutCards,
  pickPlaceCards,
} from '@/lib/tourism/placeCards';

import { addPinIcons } from './pinIcons';
import { buildPlaceCard } from './placeCardElement';

import type { Layer } from '@/lib/tourism/explore';
import type { BoundaryFeature } from '@/lib/tourism/geo';

// Province outline: union of the municipality boundaries, precomputed so the
// mask has one clean hole (overlapping per-town holes triangulate badly).
import outlineTowns from '@/data/geo/municipalities-boundaries.json';
import outline from '@/data/geo/aklan-outline.json';
import { displayName } from '@/lib/tourism/displayName';

export type TourMove = 'fly' | 'orbit' | 'tilt';

export interface MapPin {
  id: string;
  name: string;
  lat: number;
  lon: number;
  color: string;
  /** Record layer: picks the pin's shape, so type is not shown by colour alone. */
  layer: Exclude<Layer, 'all'>;
  /** Municipality slug, used when a stacked group can't be split by zooming. */
  town: string | null;
  approximate: boolean;
  label: string;
  /** A place in a town with a live notice (the Notices layer): drawn with a ring. */
  notice?: boolean;
  /** Town name for the place card (zoomed in). */
  townName?: string | null;
  /** Photo for the place card (see recordPhoto in placeCards.ts); null for the layer tile. */
  photo?: CardPhoto | null;
}

interface Props {
  boundaries: BoundaryFeature[];
  /** Shading tier (0–5) per municipality slug, by record count. */
  townTier: Map<string, number>;
  /** Colour for each tier, lowest first. */
  tierColors: string[];
  /** 'town': each municipality in its own colour; 'density': shade by record tier. */
  colorMode?: 'town' | 'density';
  /** Colour per municipality slug, for 'town' mode. */
  townColors?: Record<string, string>;
  /** Pointer over a municipality (null when it leaves). */
  onHoverTown?: (slug: string | null) => void;
  /** Guided tour stop: varies how the camera arrives. */
  tourMove?: TourMove | null;
  /** The viewer dragged, zoomed, rotated or tilted the map themselves. */
  onUserMove?: () => void;
  /** After the viewer pans or zooms the map: the area now in view, [[west, south], [east, north]]. */
  onAreaMoved?: (bounds: [[number, number], [number, number]]) => void;
  /** Record hovered in the list: its pin gets a soft highlight. */
  hoverId?: string | null;
  /** The map can't start (no WebGL) or its style failed to load. */
  onLoadError?: () => void;
  /** My trip: stops in order, drawn as a numbered, dashed route; one line per day (`day` 1, 2, ...). */
  route?: { id: string; lat: number; lon: number; day?: number }[];
  /** A new value fits the camera to the route. */
  fitRouteKey?: number;
  /** Where to centre each town's view (lon, lat), e.g. its exactly located records. */
  townCentres?: Map<string, [number, number]>;
  /** Pins to pulse twice; a new `key` replays the pulse. */
  pulse?: { ids: string[]; key: number } | null;
  townCount: Map<string, number>;
  town: string;
  pins: MapPin[];
  selected: MapPin | null;
  onTown: (slug: string) => void;
  onPin: (id: string) => void;
  /** Tap on the map outside any municipality or pin. */
  onBackground?: () => void;
  /** The camera finished moving to this town ('' = province). */
  onSettled?: (town: string) => void;
  /** Play the entrance: flat silhouette, then ease into the camera. */
  intro?: boolean;
  /**
   * Resting view as [[west, south], [east, north]] when no town or record is
   * selected (default: the whole province). Pass a stable value.
   */
  view?: [[number, number], [number, number]] | null;
  /** Zoomed in, draw a card with photo and name above each visible pin (default on). */
  placeCards?: boolean;
  /**
   * Changes when something outside the map that may cover it moves (the
   * phone bottom sheet), so the place cards are laid out again.
   */
  coverKey?: string;
  /**
   * Height in px covered at the bottom of the map (the phone sheet). The
   * camera centres records and towns in the part still visible above it.
   */
  padBottom?: number;
}

// Free vector basemap (OpenMapTiles schema, includes building heights). No API key.
const STYLE = 'https://tiles.openfreemap.org/styles/positron';
const PAD = 24;
// Flat, Google-Maps-style view: no tilt and no terrain (plan decision).
const MAX_PITCH = 0;
const INTRO_MS = 1200;
// Town focus: 2s curved flight; the chosen town stands out while the others dim to 35%.
const TOWN_FLIGHT_MS = 2000;
const REVERSE_MS = 600;
const TOWN_PITCH = 0;
const DIM_VEIL = 0.65;
/** Icon scale by zoom; the selected pin is drawn 40% larger. */
const pinSize = (selectedId: string): maplibregl.ExpressionSpecification => [
  'interpolate',
  ['linear'],
  ['zoom'],
  9,
  ['case', ['==', ['get', 'id'], selectedId], 1.05, 0.75],
  14,
  ['case', ['==', ['get', 'id'], selectedId], 1.4, 1],
];

const CLUSTER_MAX_ZOOM = 12;
/** Longer than the phone sheet's slide (--dur-base), so its final place is read. */
const COVER_SETTLE_MS = 400;
const LOAD_TIMEOUT_MS = 15_000;
// Soft tropical sea around Aklan (from the ui-ux-pro-max travel palette's
// sky family, between #F0F9FF and #BAE6FD): bluer than the warm land so the
// province reads as an island, light enough for pins and labels to stay clear.
const SEA = '#D3EAF8';
const PULSE_MS = 700;
const DASH_STEP_MS = 100;
// Marching-ants dash cycle (dash, gap) for the trip route.
const DASHES: number[][] = [
  [0, 4, 3],
  [0.5, 4, 2.5],
  [1, 4, 2],
  [1.5, 4, 1.5],
  [2, 4, 1],
  [2.5, 4, 0.5],
  [3, 4, 0],
  [0, 0.5, 3, 3.5],
  [0, 1, 3, 3],
  [0, 1.5, 3, 2.5],
  [0, 2, 3, 2],
  [0, 2.5, 3, 1.5],
  [0, 3, 3, 1],
  [0, 3.5, 3, 0.5],
];
const FILL_MS = 700;
const FILL_STAGGER_MS = 500;
const COMPASS_PATH = 'M22 4 L25 22 L22 20 L19 22 Z'; // north needle; the south half is drawn plain

/** Municipality slugs from the northernmost to the southernmost (by centre latitude). */
const NORTH_TO_SOUTH = (
  outlineTowns as { features: BoundaryFeature[] }
).features
  .map(f => {
    const [[s], [n]] = (() => {
      const pts = (
        f.geometry.type === 'Polygon'
          ? f.geometry.coordinates
          : f.geometry.coordinates.flat()
      ).flat();
      const lats = pts.map(p => p[1]);
      return [[Math.min(...lats)], [Math.max(...lats)]];
    })();
    return { slug: f.properties.slug, mid: (s + n) / 2 };
  })
  .sort((a, b) => b.mid - a.mid)
  .map(t => t.slug);

/** Province outline as an SVG path (flat projection), shown while the map loads. */
const SILHOUETTE = (() => {
  const g = outline.geometry as
    | { type: 'Polygon'; coordinates: number[][][] }
    | { type: 'MultiPolygon'; coordinates: number[][][][] };
  const rings =
    g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]);
  const pts = rings.flat();
  const minX = Math.min(...pts.map(p => p[0]));
  const maxY = Math.max(...pts.map(p => p[1]));
  // Shrink longitude so the shape keeps its proportions near 11.7°N.
  const kx = Math.cos((11.7 * Math.PI) / 180);
  const w = (Math.max(...pts.map(p => p[0])) - minX) * kx;
  const h = maxY - Math.min(...pts.map(p => p[1]));
  const d = rings
    .map(
      r =>
        'M' +
        r
          .map(([x, y]) =>
            [(((x - minX) * kx) / w) * 1000, ((maxY - y) / w) * 1000]
              .map(v => v.toFixed(1))
              .join(' ')
          )
          .join('L') +
        'Z'
    )
    .join('');
  return { d, viewBox: `0 0 1000 ${((h / w) * 1000).toFixed(0)}` };
})();

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Same curve as the --ease-out-expo CSS token.
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** Flat over the province, tilting to 3D as you zoom towards street level. */
const pitchFor = (zoom: number) =>
  Math.round(Math.min(1, Math.max(0, (zoom - 10.5) / 3.5)) * MAX_PITCH);

type LL = [[number, number], [number, number]];
function boundsOf(features: BoundaryFeature[]): LL {
  const pts = features.flatMap(f =>
    (f.geometry.type === 'Polygon'
      ? f.geometry.coordinates
      : f.geometry.coordinates.flat()
    ).flat()
  );
  const lons = pts.map(p => p[0]);
  const lats = pts.map(p => p[1]);
  return [
    [Math.min(...lons), Math.min(...lats)],
    [Math.max(...lons), Math.max(...lats)],
  ];
}

export default function AklanMap3D({
  boundaries,
  townTier,
  tierColors,
  colorMode = 'density',
  townColors = {},
  onHoverTown,
  tourMove = null,
  onUserMove,
  onAreaMoved,
  hoverId = null,
  onLoadError,
  pulse = null,
  townCentres,
  route = [],
  fitRouteKey = 0,
  townCount,
  town,
  pins,
  selected,
  onTown,
  onPin,
  intro = false,
  onBackground,
  onSettled,
  view = null,
  placeCards = true,
  coverKey,
  padBottom = 0,
}: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [ready, setReady] = useState(false);
  const needle = useRef<SVGGElement>(null);
  // Decorative loops pause while the tab is hidden.
  const [tabHidden, setTabHidden] = useState(() => document.hidden);
  useEffect(() => {
    const on = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  // Time-of-day wash in Aklan; checked every 10 minutes (no animation cost).
  const [wash, setWash] = useState(() => skyWash(aklanHour()));
  useEffect(() => {
    const id = window.setInterval(() => setWash(skyWash(aklanHour())), 600_000);
    return () => window.clearInterval(id);
  }, []);
  // Read once at mount: the entrance plays only on the first camera move.
  const introRef = useRef(intro);
  // Latest callbacks for map event handlers registered once.
  const cb = useRef({
    onTown,
    onPin,
    onBackground,
    onSettled,
    onHoverTown,
    onUserMove,
    onAreaMoved,
    onLoadError,
  });
  useEffect(() => {
    cb.current = {
      onTown,
      onPin,
      onBackground,
      onSettled,
      onHoverTown,
      onUserMove,
      onAreaMoved,
      onLoadError,
    };
  });
  const tourMoveRef = useRef(tourMove);
  tourMoveRef.current = tourMove;
  const tierColorsRef = useRef(tierColors);

  // Create the map once.
  useEffect(() => {
    if (!el.current) return;
    const province = boundsOf(boundaries);
    const lowEnd = (navigator.hardwareConcurrency ?? 4) <= 4;
    let map: MLMap;
    try {
      map = new maplibregl.Map({
        container: el.current,
        style: STYLE,
        bounds: province as LngLatBoundsLike,
        fitBoundsOptions: { padding: PAD },
        maxBounds: [
          [province[0][0] - 0.05, province[0][1] - 0.05],
          [province[1][0] + 0.05, province[1][1] + 0.05],
        ],
        maxPitch: MAX_PITCH,
        // On touch screens one finger scrolls the page; two fingers move the map.
        cooperativeGestures: window.matchMedia('(pointer: coarse)').matches,
        canvasContextAttributes: { antialias: !lowEnd },
        attributionControl: { compact: true },
      });
    } catch {
      // No WebGL (or similar): the page falls back to the list.
      cb.current.onLoadError?.();
      return;
    }
    mapRef.current = map;
    // Only the style itself failing to arrive counts as a map failure; tile
    // errors later do not. 'style.load' needs no rendered frame, and the
    // timer never fails while the tab is hidden (background tabs don't render).
    let loaded = false;
    let failTimer = 0;
    const fail = () => {
      if (!loaded) cb.current.onLoadError?.();
    };
    const arm = () => {
      window.clearTimeout(failTimer);
      failTimer = window.setTimeout(() => {
        if (document.hidden) arm();
        else fail();
      }, LOAD_TIMEOUT_MS);
    };
    arm();
    map.on('error', (e: { error?: { url?: string } }) => {
      // Sprite or glyph hiccups don't stop the map; only the style request does.
      if (!loaded && (!e.error?.url || e.error.url === STYLE)) fail();
    });
    map.once('style.load', () => {
      loaded = true;
      window.clearTimeout(failTimer);
    });
    map
      .getCanvas()
      .setAttribute(
        'aria-label',
        'Map of Aklan. Arrow keys pan, plus and minus zoom. Use the results list to choose a record.'
      );
    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      'bottom-right'
    );

    // Furthest zoom-out is exactly the whole province, at any container size.
    const fitMin = () => {
      const cam = map.cameraForBounds(province as LngLatBoundsLike, {
        padding: PAD,
      });
      if (cam?.zoom != null) map.setMinZoom(cam.zoom);
    };
    map.on('resize', fitMin);

    // A drag, zoom, rotate or tilt by the viewer (not by code) pauses the tour.
    // When such a move ends, the area in view is reported ("Search this area").
    let userMoved = false;
    for (const type of ['dragstart', 'zoomstart', 'rotatestart', 'pitchstart'])
      map.on(type, (e: { originalEvent?: Event }) => {
        if (!e.originalEvent) return;
        userMoved = true;
        cb.current.onUserMove?.();
      });
    map.on('moveend', () => {
      if (!userMoved) return;
      userMoved = false;
      const b = map.getBounds();
      cb.current.onAreaMoved?.([
        [b.getWest(), b.getSouth()],
        [b.getEast(), b.getNorth()],
      ]);
    });
    // The compass needle points to true north as the map turns.
    map.on('rotate', () => {
      if (needle.current)
        needle.current.style.transform = `rotate(${-map.getBearing()}deg)`;
    });

    // User zoom (wheel, pinch, buttons) tilts the camera with the zoom level.
    map.on('zoom', e => {
      if ((e as { originalEvent?: Event }).originalEvent)
        map.setPitch(pitchFor(map.getZoom()));
    });

    map.on('load', () => {
      fitMin();
      const g = outline.geometry as
        | { type: 'Polygon'; coordinates: number[][][] }
        | { type: 'MultiPolygon'; coordinates: number[][][][] };
      const outerRings =
        g.type === 'Polygon'
          ? [g.coordinates[0]]
          : g.coordinates.map(p => p[0]);

      applyGoogleLike(map);
      // Town colours stay at province level and fade out as you zoom in, so the
      // streets, parks and water of the Google-like base show at close range.
      const townBase = [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        0.62,
        ['get', 'opacity'],
      ];
      const townOpacity = [
        'interpolate',
        ['linear'],
        ['zoom'],
        10.5,
        townBase,
        13,
        ['*', townBase, 0.3],
      ] as unknown as maplibregl.ExpressionSpecification;

      map.addSource('towns', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
        promoteId: 'slug',
      });
      // Town colours, borders and the focus veil go under the basemap's water,
      // so the sea covers the parts of each boundary that run out over it.
      const UNDER_WATER = () => (map.getLayer('water') ? 'water' : undefined);
      // One even sea: basemap water takes the same colour as the outside mask.
      if (map.getLayer('water'))
        map.setPaintProperty('water', 'fill-color', SEA);
      map.addLayer(
        {
          id: 'town-fill',
          type: 'fill',
          source: 'towns',
          paint: {
            // Animated tier (feature-state) blended across the tier colours.
            'fill-color': [
              'interpolate',
              ['linear'],
              ['coalesce', ['feature-state', 'tier'], 0],
              ...tierColorsRef.current.flatMap((c, i) => [i, c]),
            ] as unknown as maplibregl.ExpressionSpecification,
            'fill-opacity': townOpacity,
          },
        },
        UNDER_WATER()
      );

      // Everything outside Aklan: a flat mask so focus stays on the province.
      map.addLayer({
        id: 'outside-mask',
        type: 'fill',
        source: {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [province[0][0] - 3, province[0][1] - 3],
                  [province[1][0] + 3, province[0][1] - 3],
                  [province[1][0] + 3, province[1][1] + 3],
                  [province[0][0] - 3, province[1][1] + 3],
                  [province[0][0] - 3, province[0][1] - 3],
                ],
                ...outerRings,
              ],
            },
          },
        },
        paint: { 'fill-color': SEA, 'fill-opacity': 1 },
      });

      // Entrance only: a solid Aklan silhouette that fades as the camera settles.
      if (introRef.current)
        map.addLayer({
          id: 'silhouette',
          type: 'fill',
          source: { type: 'geojson', data: outline as GeoJSON.Feature },
          paint: {
            'fill-color': '#1D4FB0',
            'fill-opacity': 0.9,
            'fill-opacity-transition': { duration: INTRO_MS, delay: 0 },
          },
        });

      map.addLayer(
        {
          id: 'town-line',
          type: 'line',
          source: 'towns',
          paint: {
            'line-color': ['case', ['get', 'selected'], '#1D4FB0', '#8a9bb5'],
            'line-width': ['case', ['get', 'selected'], 2.5, 0.8],
          },
        },
        UNDER_WATER()
      );

      // Pins cluster at low zoom; count bubbles expand on tap.
      addPinIcons(map);
      map.addSource('pins', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
        cluster: true,
        clusterMaxZoom: CLUSTER_MAX_ZOOM,
        clusterRadius: 36,
      });
      const isCluster = [
        'has',
        'point_count',
      ] as maplibregl.ExpressionSpecification;
      const notCluster = ['!', isCluster] as maplibregl.ExpressionSpecification;
      const bubble = [
        'step',
        ['get', 'point_count'],
        15,
        10,
        18,
        50,
        23,
      ] as maplibregl.ExpressionSpecification;
      map.addLayer({
        id: 'cluster-shadow',
        type: 'circle',
        source: 'pins',
        filter: isCluster,
        paint: {
          'circle-radius': ['+', bubble, 3],
          'circle-color': '#0f234b',
          'circle-opacity': 0.22,
          'circle-blur': 0.7,
          'circle-translate': [0, 2],
        },
      });
      map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'pins',
        filter: isCluster,
        paint: {
          'circle-radius': bubble,
          'circle-color': '#1D4FB0',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 3,
        },
      });
      map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'pins',
        filter: isCluster,
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['Noto Sans Bold'],
          'text-size': 13,
          'text-allow-overlap': true,
          'text-ignore-placement': true,
        },
        paint: { 'text-color': '#ffffff' },
      });
      // List hover: a soft halo at the record's position. Its own one-point
      // source, so it shows even while the pin sits inside a cluster bubble.
      map.addSource('pin-hover', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'pin-hover',
        type: 'circle',
        source: 'pin-hover',
        paint: {
          // Wider than the largest cluster bubble, so it reads as a ring around it.
          'circle-radius': 26,
          'circle-color': 'rgba(29,79,176,0.12)',
          'circle-stroke-color': '#1D4FB0',
          'circle-stroke-width': 2.5,
          'circle-stroke-opacity': 0.8,
        },
      });
      // Calendar pick: expanding rings on the matching pins, played twice.
      map.addSource('pin-pulse', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'pin-pulse',
        type: 'circle',
        source: 'pin-pulse',
        paint: {
          'circle-radius': 10,
          'circle-color': 'rgba(0,0,0,0)',
          'circle-stroke-color': '#b45309',
          'circle-stroke-width': 3,
          'circle-stroke-opacity': 0,
        },
      });
      // Notices layer: an orange ring around places in towns with a live notice.
      map.addLayer({
        id: 'pin-notice',
        type: 'circle',
        source: 'pins',
        filter: ['all', notCluster, ['==', ['get', 'notice'], true]],
        paint: {
          'circle-radius': 17,
          'circle-color': 'rgba(0,0,0,0)',
          'circle-stroke-color': '#b45309',
          'circle-stroke-width': 3,
        },
      });
      // Selected pin: a brand ring under the enlarged icon.
      map.addLayer({
        id: 'pin-ring',
        type: 'circle',
        source: 'pins',
        filter: ['all', notCluster, ['==', ['get', 'id'], '']],
        paint: {
          'circle-radius': 19,
          'circle-color': 'rgba(29,79,176,0.12)',
          'circle-stroke-color': '#1D4FB0',
          'circle-stroke-width': 3,
        },
      });
      map.addLayer({
        id: 'pins',
        type: 'symbol',
        source: 'pins',
        filter: notCluster,
        layout: {
          'icon-image': [
            'concat',
            'pin-',
            ['get', 'layer'],
            ['case', ['get', 'approximate'], '-approx', ''],
          ],
          'icon-size': pinSize(''),
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
          'symbol-sort-key': ['case', ['==', ['get', 'id'], ''], 1, 0],
        },
      });

      // Veil over every other town (and its pins): opacity 0.65 leaves them at 35%.
      map.addLayer(
        {
          id: 'town-dim',
          type: 'fill',
          source: 'towns',
          filter: ['!=', ['get', 'slug'], ''],
          paint: { 'fill-color': '#eef1f5', 'fill-opacity': 0 },
        },
        UNDER_WATER()
      );

      // Hover: municipality highlight and a name tooltip.
      const tip = new maplibregl.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 10,
      });
      let hovered: string | number | undefined;
      map.on('mousemove', 'town-fill', e => {
        const f = e.features?.[0];
        if (!f) return;
        if (hovered !== undefined)
          map.setFeatureState(
            { source: 'towns', id: hovered },
            { hover: false }
          );
        if (hovered !== f.id) cb.current.onHoverTown?.(String(f.id));
        hovered = f.id;
        if (hovered !== undefined)
          map.setFeatureState(
            { source: 'towns', id: hovered },
            { hover: true }
          );
        map.getCanvas().style.cursor = 'pointer';
        const n = f.properties.count as number;
        tip
          .setLngLat(e.lngLat)
          .setText(`${f.properties.name} · ${n} record${n === 1 ? '' : 's'}`)
          .addTo(map);
      });
      map.on('mouseleave', 'town-fill', () => {
        if (hovered !== undefined)
          map.setFeatureState(
            { source: 'towns', id: hovered },
            { hover: false }
          );
        hovered = undefined;
        map.getCanvas().style.cursor = '';
        tip.remove();
        cb.current.onHoverTown?.(null);
      });
      map.on('mouseenter', 'pins', e => {
        map.getCanvas().style.cursor = 'pointer';
        const f = e.features?.[0];
        if (f)
          tip.setLngLat(e.lngLat).setText(String(f.properties.name)).addTo(map);
      });
      map.on('mouseleave', 'pins', () => tip.remove());
      map.on('mouseenter', 'clusters', e => {
        map.getCanvas().style.cursor = 'pointer';
        const n = e.features?.[0]?.properties.point_count as number;
        tip
          .setLngLat(e.lngLat)
          .setText(`${n} records · tap to expand`)
          .addTo(map);
      });
      map.on('mouseleave', 'clusters', () => {
        map.getCanvas().style.cursor = '';
        tip.remove();
      });

      // Clicks: a pin wins over the municipality underneath it.
      map.on('click', e => {
        const hit = map.queryRenderedFeatures(e.point, {
          layers: ['clusters', 'pins', 'town-fill'],
        });
        const cluster = hit.find(f => f.layer.id === 'clusters');
        const pin = hit.find(f => f.layer.id === 'pins');
        if (cluster) {
          // Zoom just far enough for this group to split apart.
          const src = map.getSource('pins') as GeoJSONSource;
          const centre = (cluster.geometry as GeoJSON.Point).coordinates as [
            number,
            number,
          ];
          const id = cluster.properties.cluster_id as number;
          void src.getClusterExpansionZoom(id).then(async z => {
            if (z <= CLUSTER_MAX_ZOOM) {
              map.easeTo({
                center: centre,
                zoom: Math.min(z + 0.25, 16),
                pitch: pitchFor(z),
                duration: 600,
              });
              return;
            }
            // Records stacked on one approximate pin never split; open their town instead.
            const [leaf] = await src.getClusterLeaves(id, 1, 0);
            const slug = leaf?.properties?.town as string | undefined;
            if (slug) cb.current.onTown(slug);
          });
        } else if (pin) cb.current.onPin(String(pin.properties.id));
        else if (hit[0]) cb.current.onTown(String(hit[0].properties.slug));
        else cb.current.onBackground?.();
      });

      // My trip: casing + dashed line + numbered stops, above everything else.
      map.addSource('route', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'route-casing',
        type: 'line',
        source: 'route',
        filter: ['==', ['geometry-type'], 'LineString'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#ffffff',
          'line-width': 7,
          'line-opacity': 0.9,
        },
      });
      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        filter: ['==', ['geometry-type'], 'LineString'],
        layout: { 'line-cap': 'butt', 'line-join': 'round' },
        paint: {
          // Days alternate blue and orange, so neighbouring days never match.
          'line-color': [
            'case',
            ['==', ['%', ['get', 'day'], 2], 0],
            '#b45309',
            '#1D4FB0',
          ],
          'line-width': 3.5,
          'line-dasharray': DASHES[0],
        },
      });
      map.addLayer({
        id: 'route-stops',
        type: 'circle',
        source: 'route',
        filter: ['==', ['geometry-type'], 'Point'],
        // White disc with a navy edge and number: unlike the blue, filled
        // cluster bubbles, so a stop number never reads as a record count.
        paint: {
          'circle-radius': 12,
          'circle-color': '#ffffff',
          'circle-stroke-color': '#0f234b',
          'circle-stroke-width': 3,
        },
      });
      map.addLayer({
        id: 'route-num',
        type: 'symbol',
        source: 'route',
        filter: ['==', ['geometry-type'], 'Point'],
        layout: {
          'text-field': ['to-string', ['get', 'n']],
          'text-font': ['Noto Sans Bold'],
          'text-size': 12,
          'text-allow-overlap': true,
          'text-ignore-placement': true,
        },
        paint: { 'text-color': '#0f234b' },
      });

      setReady(true);
    });

    return () => {
      window.clearTimeout(failTimer);
      map.remove();
      mapRef.current = null;
    };
  }, [boundaries]);

  // Municipality shading and selection.
  useEffect(() => {
    const src = mapRef.current?.getSource('towns') as GeoJSONSource | undefined;
    if (!ready || !src) return;
    src.setData({
      type: 'FeatureCollection',
      features: boundaries.map(f => {
        const slug = f.properties.slug;
        return {
          type: 'Feature',
          properties: {
            slug,
            name: f.properties.name,
            count: townCount.get(slug) ?? 0,
            selected: slug === town,
            opacity: town && slug !== town ? 0.12 : town ? 0.6 : 0.42,
          },
          geometry: f.geometry,
        };
      }),
    });
  }, [ready, boundaries, townCount, town]);

  // Fill colour follows the mode: one colour per municipality, or the
  // animated record-density tier blended across the tier colours.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    map.setPaintProperty(
      'town-fill',
      'fill-color',
      (colorMode === 'town'
        ? [
            'match',
            ['get', 'slug'],
            ...Object.entries(townColors).flat(),
            '#94a3b8',
          ]
        : [
            'interpolate',
            ['linear'],
            ['coalesce', ['feature-state', 'tier'], 0],
            ...tierColorsRef.current.flatMap((c, i) => [i, c]),
          ]) as unknown as maplibregl.ExpressionSpecification
    );
    // townColors is a stable module constant.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, colorMode]);

  // Shading tiers fill in from the lowest tier: 700 ms per town, north to south
  // on first load; later changes tween from the current shade with no stagger.
  const shownTier = useRef(new Map<string, number>());
  const firstFill = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const target = (slug: string) => townTier.get(slug) ?? 0;
    const set = (slug: string, tier: number) => {
      shownTier.current.set(slug, tier);
      map.setFeatureState({ source: 'towns', id: slug }, { tier });
    };
    if (reducedMotion()) {
      NORTH_TO_SOUTH.forEach(s => set(s, target(s)));
      return;
    }
    const stagger = firstFill.current ? FILL_STAGGER_MS : 0;
    firstFill.current = false;
    const from = new Map(
      NORTH_TO_SOUTH.map(s => [s, shownTier.current.get(s) ?? 0])
    );
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      let done = true;
      NORTH_TO_SOUTH.forEach((s, i) => {
        const delay = (stagger * i) / Math.max(1, NORTH_TO_SOUTH.length - 1);
        const p = Math.min(1, Math.max(0, (now - t0 - delay) / FILL_MS));
        if (p < 1) done = false;
        const a = from.get(s) ?? 0;
        set(s, a + (target(s) - a) * (1 - Math.pow(1 - p, 3)));
      });
      if (!done) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [ready, townTier]);

  // Record pins.
  useEffect(() => {
    const src = mapRef.current?.getSource('pins') as GeoJSONSource | undefined;
    if (!ready || !src) return;
    src.setData({
      type: 'FeatureCollection',
      features: pins.map(p => ({
        type: 'Feature',
        properties: {
          id: p.id,
          name: `${displayName(p.name)} · ${p.label}${p.approximate ? ' (approximate location)' : ''}${p.notice ? ' · notice in this town' : ''}`,
          notice: !!p.notice,
          color: p.color,
          layer: p.layer,
          town: p.town ?? '',
          approximate: p.approximate,
        },
        geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
      })),
    });
  }, [ready, pins]);

  // Town focus: dim the others (the chosen town keeps a stronger fill and a bold
  // border, both under the water so they stop at the coast); reverse when cleared.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const still = reducedMotion();
    const ms = still ? 0 : town ? TOWN_FLIGHT_MS : REVERSE_MS;
    map.setPaintProperty('town-dim', 'fill-opacity-transition', {
      duration: ms,
      delay: 0,
    });
    if (!town) {
      map.setPaintProperty('town-dim', 'fill-opacity', 0);
      map.setPaintProperty('pins', 'icon-opacity', 1);
      return;
    }
    map.setFilter('town-dim', ['!=', ['get', 'slug'], town]);
    map.setPaintProperty('town-dim', 'fill-opacity', DIM_VEIL);
    // The veil sits under the water now, so other towns' pins fade directly.
    map.setPaintProperty('pins', 'icon-opacity', [
      'case',
      ['==', ['get', 'town'], town],
      1,
      0.35,
    ]);
  }, [ready, town]);

  // Keep camera targets clear of what covers the bottom of the map. Set before
  // the camera effect below, so a flight started in the same update uses it.
  const padded = useRef(false);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || (!padBottom && !padded.current)) return;
    padded.current = true;
    map.setPadding({ top: 0, right: 0, left: 0, bottom: padBottom });
  }, [ready, padBottom]);

  // Camera: fly to the record (street level, tilted), the town, or the province.
  // MapLibre skips the animation when the user prefers reduced motion.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    let target: maplibregl.FlyToOptions & { duration: number };
    if (selected) {
      target = {
        center: [selected.lon, selected.lat],
        zoom: 16,
        pitch: MAX_PITCH,
        bearing: -20,
        duration: 2200,
      };
    } else {
      const f = boundaries.find(b => b.properties.slug === town);
      const bounds = (
        f ? boundsOf([f]) : (view ?? boundsOf(boundaries))
      ) as LngLatBoundsLike;
      const cam = map.cameraForBounds(bounds, { padding: f ? 48 : PAD });
      if (!cam) return;
      // Boundaries reach out over the sea, so when a town has exactly located
      // records, centre on them (the town proper) and come in a little closer.
      const centre = f ? townCentres?.get(f.properties.slug) : undefined;
      const zoom = Math.max(
        (cam.zoom ?? 10) + (centre ? 0.4 : 0),
        map.getMinZoom()
      );
      target = {
        center: centre ?? cam.center,
        zoom,
        // Tilt town views for a sense of terrain.
        pitch: f ? Math.max(pitchFor(zoom), TOWN_PITCH) : pitchFor(zoom),
        bearing: f ? -12 : 0,
        duration: f ? TOWN_FLIGHT_MS : 1600,
        ...(f && tourMoveRef.current === 'tilt' ? { pitch: 0 } : {}),
        // Curved path: rise to a slightly wider view mid-flight, then drop in.
        minZoom: f
          ? Math.max(map.getMinZoom(), Math.min(map.getZoom(), zoom) - 0.75)
          : undefined,
      };
    }

    const settledOn = selected ? null : town;
    const move = !selected && town ? tourMoveRef.current : null;
    const onEnd = () => {
      if (settledOn !== null) cb.current.onSettled?.(settledOn);
      // Tour stops vary how the camera finishes: a slow orbit or a tilt up.
      if (reducedMotion() || !move) return;
      if (move === 'orbit')
        map.easeTo({
          bearing: map.getBearing() + 40,
          duration: 2800,
          easing: t => t,
        });
      else if (move === 'tilt')
        map.easeTo({ pitch: MAX_PITCH, duration: 1800, easing: easeOutExpo });
    };
    // Listen only after starting the move: starting it stops any earlier flight,
    // and that stop fires its own moveend.
    const listen = () => {
      if (reducedMotion()) onEnd();
      else map.once('moveend', onEnd);
    };

    if (introRef.current) {
      // Entrance: straight ease (no zoom-out arc) from the flat province view.
      introRef.current = false;
      map.easeTo({ ...target, duration: INTRO_MS, easing: easeOutExpo });
      listen();
      if (map.getLayer('silhouette')) {
        map.setPaintProperty('silhouette', 'fill-opacity', 0);
        const id = window.setTimeout(() => {
          if (map.getLayer('silhouette')) map.removeLayer('silhouette');
        }, INTRO_MS + 100);
        return () => {
          window.clearTimeout(id);
          map.off('moveend', onEnd);
        };
      }
      return () => {
        map.off('moveend', onEnd);
      };
    }
    map.flyTo({
      ...target,
      curve: selected ? 1.5 : move === 'fly' ? 1.8 : 1.42,
    });
    listen();
    return () => {
      map.off('moveend', onEnd);
    };
  }, [ready, boundaries, town, selected, townCentres, view]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const pin = hoverId ? pins.find(p => p.id === hoverId) : null;
    (map.getSource('pin-hover') as GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: pin
        ? [
            {
              type: 'Feature',
              properties: {},
              geometry: { type: 'Point', coordinates: [pin.lon, pin.lat] },
            },
          ]
        : [],
    });
  }, [ready, hoverId, pins]);

  // My trip route data, and a marching-dash animation while it has a line.
  const routeKey = route.map(r => `${r.id}:${r.day ?? 1}`).join();
  // Stops grouped by day; only a day with two or more stops gets a line.
  const routeDays = Object.values(
    route.reduce<Record<number, typeof route>>((acc, r) => {
      (acc[r.day ?? 1] ??= []).push(r);
      return acc;
    }, {})
  );
  const hasLine = routeDays.some(d => d.length > 1);
  useEffect(() => {
    const map = mapRef.current;
    const src = map?.getSource('route') as GeoJSONSource | undefined;
    if (!ready || !map || !src) return;
    src.setData({
      type: 'FeatureCollection',
      features: [
        ...routeDays
          .filter(d => d.length > 1)
          .map(d => ({
            type: 'Feature' as const,
            properties: { day: d[0].day ?? 1 },
            geometry: {
              type: 'LineString' as const,
              coordinates: d.map(r => [r.lon, r.lat]),
            },
          })),
        ...route.map((r, i) => ({
          type: 'Feature' as const,
          properties: { n: i + 1 },
          geometry: { type: 'Point' as const, coordinates: [r.lon, r.lat] },
        })),
      ],
    });
    if (!hasLine || reducedMotion()) {
      map.setPaintProperty('route-line', 'line-dasharray', DASHES[0]);
      return;
    }
    // ~10 steps a second via rAF, so it stops by itself in hidden tabs.
    let raf = 0;
    let last = 0;
    let step = 0;
    const frame = (now: number) => {
      if (now - last >= DASH_STEP_MS) {
        last = now;
        step = (step + 1) % DASHES.length;
        map.setPaintProperty('route-line', 'line-dasharray', DASHES[step]);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // routeKey captures every change to the stop list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, routeKey]);

  // "Show route": fit the camera to the stops.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !fitRouteKey || route.length === 0) return;
    if (route.length === 1) {
      map.flyTo({ center: [route[0].lon, route[0].lat], zoom: 13 });
      return;
    }
    const lons = route.map(r => r.lon);
    const lats = route.map(r => r.lat);
    // Fit top-down, with room for the layer panel on the left (wider screens).
    const wide = map.getContainer().clientWidth >= 640;
    const cam = map.cameraForBounds(
      [
        [Math.min(...lons), Math.min(...lats)],
        [Math.max(...lons), Math.max(...lats)],
      ],
      {
        padding: wide
          ? { top: 70, right: 70, bottom: 90, left: 230 }
          : { top: 110, right: 40, bottom: 90, left: 40 },
        maxZoom: 14,
      }
    );
    if (cam)
      map.flyTo({
        ...cam,
        zoom: Math.max(cam.zoom ?? 10, map.getMinZoom()),
        pitch: 0,
        bearing: 0,
        duration: 1400,
      });
    // Only a new fitRouteKey should move the camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, fitRouteKey]);

  // Pulse the calendar's matching pins twice (skipped with reduced motion).
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !pulse || reducedMotion()) return;
    const want = new Set(pulse.ids);
    (map.getSource('pin-pulse') as GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: pins
        .filter(p => want.has(p.id))
        .map(p => ({
          type: 'Feature',
          properties: {},
          geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
        })),
    });
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = (now - t0) / PULSE_MS;
      if (t >= 2) {
        map.setPaintProperty('pin-pulse', 'circle-stroke-opacity', 0);
        return;
      }
      const p = t % 1;
      map.setPaintProperty('pin-pulse', 'circle-radius', 10 + 24 * p);
      map.setPaintProperty('pin-pulse', 'circle-stroke-opacity', 1 - p);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // Replays only when a new pulse is requested.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, pulse?.key]);

  // Place cards: zoomed in to CARD_ZOOM or closer, a card above each visible
  // pin (best first, capped; see placeCards.ts). They come from `pins`, the
  // same filtered list the pin layer draws. Cards sit above their pin, so no
  // pin is ever covered by its own card and the pin layer stays as it is.
  const pinsRef = useRef(pins);
  pinsRef.current = pins;
  const selectedIdRef = useRef<string | null>(null);
  selectedIdRef.current = selected?.id ?? null;
  const redrawCards = useRef<() => void>(() => {});
  // Ids with a card on screen: the selected pin's popup steps aside for its card.
  const [cardIds, setCardIds] = useState<string[]>([]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !placeCards) return;
    const cards = new Map<
      string,
      {
        pin: MapPin;
        el: HTMLDivElement;
        marker: maplibregl.Marker;
        setSelected: (on: boolean) => void;
      }
    >();
    const publish = () => {
      const ids = [...cards.keys()].sort();
      setCardIds(prev => (prev.join() === ids.join() ? prev : ids));
    };
    const drop = (id: string) => {
      cards.get(id)?.marker.remove();
      cards.delete(id);
    };
    const redraw = () => {
      // No work while the tab is hidden; visibilitychange redraws on return.
      if (document.hidden) return;
      // Records cluster up to CLUSTER_MAX_ZOOM, so cards start past it.
      if (map.getZoom() < Math.max(CARD_ZOOM, CLUSTER_MAX_ZOOM + 1)) {
        for (const id of [...cards.keys()]) drop(id);
        publish();
        return;
      }
      const b = map.getBounds();
      const c = map.getCenter();
      const selectedId = selectedIdRef.current;
      // Phones get fewer, smaller cards.
      const size = cardSizeFor(window.innerWidth);
      const picked = pickPlaceCards(pinsRef.current, {
        cap: cardCapFor(window.innerWidth),
        zoom: map.getZoom(),
        bounds: [
          [b.getWest(), b.getSouth()],
          [b.getEast(), b.getNorth()],
        ],
        center: { lat: c.lat, lon: c.lng },
        selectedId,
      });
      // Keep clear of the map's controls (zoom, attribution) and of the
      // page's overlays on the map (layers panel, tour, Search this area).
      const box = map.getContainer();
      const cr = box.getBoundingClientRect();
      const rel = (r: DOMRect): Box => ({
        x: r.left - cr.left,
        y: r.top - cr.top,
        w: r.width,
        h: r.height,
      });
      const blocked = [
        ...box.querySelectorAll('.maplibregl-ctrl'),
        ...Array.from(box.parentElement?.children ?? []).filter(
          n => n !== box && n.querySelector('button, a, input, select')
        ),
        // Anything else that sits over the map, such as the phone sheet.
        ...document.querySelectorAll('[data-map-cover]'),
      ]
        .map(n => rel(n.getBoundingClientRect()))
        .filter(r => r.w > 0 && r.h > 0);
      const shown = layoutCards(
        picked.map(p => {
          const pt = map.project([p.lon, p.lat]);
          return {
            item: p,
            box: {
              x: pt.x - size.w / 2,
              y: pt.y - CARD_GAP - size.h,
              w: size.w,
              h: size.h,
            },
          };
        }),
        { x: 0, y: 0, w: cr.width, h: cr.height },
        blocked
      );
      const keep = new Set(shown.map(p => p.id));
      for (const [id, card] of [...cards])
        // A changed pin (new data, notices, layers) gets a fresh card.
        if (!keep.has(id) || !shown.includes(card.pin)) drop(id);
      for (const p of shown) {
        if (cards.has(p.id)) continue;
        const { el, setSelected } = buildPlaceCard(
          p,
          id => cb.current.onPin(id),
          size
        );
        const marker = new maplibregl.Marker({
          element: el,
          anchor: 'bottom',
          offset: [0, -CARD_GAP],
        })
          .setLngLat([p.lon, p.lat])
          .addTo(map);
        // MapLibre makes a marker a "Map marker" button; the card inside is
        // the button, and a button must not sit inside another.
        el.removeAttribute('role');
        el.removeAttribute('aria-label');
        cards.set(p.id, { pin: p, el, marker, setSelected });
      }
      for (const [id, card] of cards) card.setSelected(id === selectedId);
      // Tab order follows screen order (top to bottom, left to right), unless
      // keyboard focus is in a card: moving it would drop the focus.
      const focused = [...cards.values()].some(k =>
        k.el.contains(document.activeElement)
      );
      if (!focused)
        for (const p of shown) {
          const el = cards.get(p.id)!.el;
          el.parentElement?.appendChild(el);
        }
      publish();
    };
    let raf = 0;
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), redraw()));
    };
    redrawCards.current = schedule;
    const onVisible = () => !document.hidden && schedule();
    map.on('moveend', schedule);
    map.on('zoomend', schedule);
    map.on('resize', schedule);
    document.addEventListener('visibilitychange', onVisible);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      redrawCards.current = () => {};
      map.off('moveend', schedule);
      map.off('zoomend', schedule);
      map.off('resize', schedule);
      document.removeEventListener('visibilitychange', onVisible);
      for (const id of [...cards.keys()]) drop(id);
      setCardIds([]);
    };
  }, [ready, placeCards]);
  // New pins (filters, layers) or a new selection: redraw the cards.
  useEffect(() => redrawCards.current(), [pins, selected?.id]);
  // Something covering the map moved (the phone sheet): lay out now, and again
  // once its slide has finished, since a card dropped mid-slide stays dropped.
  useEffect(() => {
    if (coverKey === undefined) return;
    redrawCards.current();
    const id = window.setTimeout(() => redrawCards.current(), COVER_SETTLE_MS);
    return () => window.clearTimeout(id);
  }, [coverKey]);

  // Selected pin grows and gains a ring; the label is anchored above it.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const id = selected?.id ?? '';
    map.setLayoutProperty('pins', 'icon-size', pinSize(id));
    map.setLayoutProperty('pins', 'symbol-sort-key', [
      'case',
      ['==', ['get', 'id'], id],
      1,
      0,
    ]);
    map.setFilter('pin-ring', [
      'all',
      ['!', ['has', 'point_count']],
      ['==', ['get', 'id'], id],
    ]);
    // A selected pin with a card on screen is already labelled by its card.
    if (!selected || cardIds.includes(selected.id)) return;
    const label = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = displayName(selected.name);
    const sub = document.createElement('div');
    sub.textContent = selected.label;
    label.append(title, sub);
    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 22,
    })
      .setLngLat([selected.lon, selected.lat])
      .setDOMContent(label)
      .addTo(map);
    return () => {
      popup.remove();
    };
  }, [ready, selected, cardIds]);

  return (
    <>
      <div
        ref={el}
        role='region'
        aria-label='Map of Aklan. Use the list below to select records with a keyboard.'
        className='h-full w-full bg-[#D3EAF8] [&_.maplibregl-canvas:focus]:outline-3 [&_.maplibregl-canvas:focus]:-outline-offset-4 [&_.maplibregl-canvas:focus]:outline-[#1D4FB0]'
      />
      {/* Atmosphere: decorative only, never intercepts taps. */}
      <div
        aria-hidden='true'
        className='aklan-waves pointer-events-none absolute inset-0 z-[1]'
        style={{ animationPlayState: tabHidden ? 'paused' : undefined }}
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 z-[2] transition-opacity duration-[2s]'
        data-phase={wash.phase}
        style={{
          opacity: wash.opacity,
          // The sun sets to the west, over Boracay: warmest at the left edge.
          background: `radial-gradient(120% 90% at 0% 60%, ${wash.color}, transparent 70%)`,
          mixBlendMode: 'soft-light',
        }}
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(15,35,75,0.22)_100%)]'
      />
      <svg
        aria-hidden='true'
        viewBox='0 0 44 44'
        className='pointer-events-none absolute top-[64px] right-3 z-[4] h-11 w-11 drop-shadow'
      >
        <circle cx='22' cy='22' r='20' fill='rgba(255,255,255,0.9)' />
        <g
          className='aklan-compass-ring'
          style={{ animationPlayState: tabHidden ? 'paused' : undefined }}
        >
          {Array.from({ length: 24 }, (_, i) => (
            <line
              key={i}
              x1='22'
              y1='3.5'
              x2='22'
              y2={i % 6 === 0 ? 7.5 : 5.5}
              stroke='#8a9bb5'
              strokeWidth='1'
              transform={`rotate(${i * 15} 22 22)`}
            />
          ))}
        </g>
        <g ref={needle} style={{ transformOrigin: '22px 22px' }}>
          <path d={COMPASS_PATH} fill='#BE123C' />
          <path d='M22 40 L25 22 L22 24 L19 22 Z' fill='#8a9bb5' />
          <text
            x='22'
            y='15.5'
            textAnchor='middle'
            fontSize='6'
            fontWeight='700'
            fill='#0f234b'
          >
            N
          </text>
        </g>
      </svg>
      {!ready && (
        <div
          role='status'
          className='skeleton-shimmer absolute inset-0 z-[400] flex items-center justify-center bg-[#D3EAF8]'
        >
          <svg
            aria-hidden='true'
            viewBox={SILHOUETTE.viewBox}
            className='h-3/4 w-3/4 text-[#F4F1EA]'
          >
            <path d={SILHOUETTE.d} fill='currentColor' />
          </svg>
          <span className='sr-only'>Loading map</span>
        </div>
      )}
    </>
  );
}
