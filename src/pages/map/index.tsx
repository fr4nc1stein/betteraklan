import {
  FC,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Link, useSearchParams } from 'react-router-dom';

import type { Feature } from 'geojson';
import L from 'leaflet';
import type { Layer, LeafletMouseEvent, PathOptions } from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet/dist/leaflet.css';
import {
  ArrowRightIcon,
  BedDoubleIcon,
  CloudSunIcon,
  HeartPulseIcon,
  LandmarkIcon,
  LocateFixedIcon,
  LucideIcon,
  MapIcon,
  Maximize2Icon,
  MinusIcon,
  NavigationIcon,
  PlaneIcon,
  PlusIcon,
  SearchIcon,
  SparkleIcon,
  XIcon,
} from 'lucide-react';
import {
  GeoJSON,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';

import {
  Breadcrumbs,
  NotListed,
  buttonPrimary,
  buttonSecondary,
} from '@/components/site';

import { cn } from '@/lib/utils';
import {
  MunicipalityWeather,
  fetchAllMunicipalitiesWeather,
} from '@/lib/weather';

import { photoCredit } from '@/data/photos';
import { sentenceCase } from '@/hooks/useWeatherNow';

import { FacilityDetails, FacilityDirectory } from './FacilityDirectory';
import {
  facilities,
  facilityById,
  facilityType,
  type Facility,
} from './facilities';
import './map.css';
import {
  airportIcon,
  hallIcon,
  healthIcon,
  clusterIcon,
  selectedIcon,
  spotIcon,
  stayIcon,
  townLabelIcon,
  youAreHereIcon,
} from './markers';
import {
  Selection,
  StayGroup,
  airports,
  boundaries,
  normaliseTownSlug,
  searchPlaces,
  selectionKey,
  spots,
  stayGroups,
  stays,
  townBySlug,
  towns,
} from './places';

/* -------------------------------------------------------------------------- */
/* Geometry helpers                                                           */
/* -------------------------------------------------------------------------- */

const townBounds: Record<string, L.LatLngBounds> = Object.fromEntries(
  boundaries.features.map(f => [
    (f.properties as { slug: string }).slug,
    L.geoJSON(f).getBounds(),
  ])
);
const aklanBounds = L.geoJSON(boundaries).getBounds();

const PANEL_SPACE = 448; // floating panel (400px) + its 24px margins
const isDesktop = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(min-width: 768px)').matches;
const fitPadding = (): L.FitBoundsOptions =>
  isDesktop()
    ? { paddingTopLeft: [PANEL_SPACE, 32], paddingBottomRight: [80, 32] }
    : { padding: [16, 16] };

const positionOf = (s: Selection): [number, number] | null => {
  switch (s.kind) {
    case 'facility': {
      const pin = s.place.pin;
      return pin ? [pin.lat, pin.lon] : null;
    }
    case 'town': {
      const t = townBySlug(s.slug);
      return t ? [t.lat, t.lon] : null;
    }
    case 'spot': {
      const p = spots.find(x => x.id === s.id);
      return p ? [p.lat, p.lon] : null;
    }
    case 'airport': {
      const a = airports.find(x => x.slug === s.slug);
      return a ? [a.lat, a.lon] : null;
    }
    case 'stay': {
      const g = stayGroups.find(x => x.key === s.key);
      return g ? [g.lat, g.lon] : null;
    }
    case 'point':
      return [s.lat, s.lon];
  }
};

/**
 * Read the focus from the address bar:
 * - ?facility=<id> opens a directory listing with or without a map pin;
 * - ?town=<slug> or ?municipality=<slug> (e.g. kalibo, new-washington; also
 *   accepts "municipality-of-kalibo") zooms to and highlights that town;
 * - ?lat=<lat>&lon=<lon>&label=<text> drops a pin at a point.
 */
const selectionFromParams = (params: URLSearchParams): Selection | null => {
  const place = facilityById(params.get('facility'));
  if (place) return { kind: 'facility', place };
  const town = params.get('town') ?? params.get('municipality');
  if (town) {
    const slug = normaliseTownSlug(town);
    if (townBySlug(slug)) return { kind: 'town', slug };
  }
  const lat = Number(params.get('lat'));
  const lon = Number(params.get('lon'));
  if (params.get('lat') && params.get('lon') && !isNaN(lat) && !isNaN(lon))
    return {
      kind: 'point',
      lat,
      lon,
      label: params.get('label')?.slice(0, 80) || 'Selected place',
    };
  return null;
};

/* -------------------------------------------------------------------------- */
/* Layers                                                                     */
/* -------------------------------------------------------------------------- */

type LayerId =
  | 'spots'
  | 'stays'
  | 'airports'
  | 'outlines'
  | 'weather'
  | 'townHalls'
  | 'health';
type WeatherState = 'idle' | 'loading' | 'ready' | 'error';

interface LayerRow {
  id: LayerId;
  label: string;
  icon: LucideIcon;
  color: string;
  count?: number;
}

const LAYER_ROWS: LayerRow[] = [
  {
    id: 'spots',
    label: 'Tourist spots',
    icon: SparkleIcon,
    color: '#0e9384',
    count: spots.length,
  },
  {
    id: 'stays',
    label: 'Places to stay',
    icon: BedDoubleIcon,
    color: '#0b5cdb',
    count: stays.length,
  },
  {
    id: 'airports',
    label: 'Airports',
    icon: PlaneIcon,
    color: '#0b1b3f',
    count: airports.length,
  },
  {
    id: 'outlines',
    label: 'Town outlines and names',
    icon: MapIcon,
    color: '#4f7a28',
    count: towns.length,
  },
  { id: 'weather', label: 'Weather now', icon: CloudSunIcon, color: '#0086c9' },
  {
    id: 'townHalls',
    label: 'Town halls',
    icon: LandmarkIcon,
    color: 'var(--color-ba-navy)',
    count: facilities.filter(f => f.layer === 'townHalls' && f.pin).length,
  },
  {
    id: 'health',
    label: 'Hospitals & health centres',
    icon: HeartPulseIcon,
    color: 'var(--color-ba-red)',
    count: facilities.filter(f => f.layer === 'health' && f.pin).length,
  },
];

const Switch: FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type='button'
    role='switch'
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={cn(
      'relative h-[22px] w-10 shrink-0 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:ring-offset-2 focus-visible:outline-none',
      checked ? 'bg-ba-blue' : 'bg-[#d0d5dd]'
    )}
  >
    <span
      className={cn(
        'absolute top-0.5 left-0.5 size-[18px] rounded-full bg-white shadow-sm transition-transform',
        checked && 'translate-x-[18px]'
      )}
    />
  </button>
);

/* -------------------------------------------------------------------------- */
/* Map internals (must live inside <MapContainer>)                             */
/* -------------------------------------------------------------------------- */

/** Fits Aklan on load, flies to focused places, tracks zoom for labels. */
function MapEffects({
  focus,
  onLocate,
}: {
  focus: { sel: Selection; n: number } | null;
  onLocate: (latlng: L.LatLng | null) => void;
}) {
  const map = useMap();

  const updateFar = useCallback(() => {
    map.getContainer().classList.toggle('ba-map--far', map.getZoom() < 10);
  }, [map]);

  useMapEvents({
    zoomend: updateFar,
    locationfound: e => onLocate(e.latlng),
    locationerror: () => onLocate(null),
  });

  useEffect(() => {
    map.attributionControl?.setPrefix(false);
    updateFar();
  }, [map, updateFar]);

  useEffect(() => {
    const s = focus?.sel;
    const town =
      s?.kind === 'town'
        ? s.slug
        : s?.kind === 'facility' && !s.place.pin
          ? s.place.town.slug
          : null;
    const point = s && !town ? positionOf(s) : null;
    const closeUp = s?.kind === 'stay' || s?.kind === 'facility';
    const bounds = town
      ? townBounds[town]
      : point
        ? L.latLng(point).toBounds(closeUp ? 400 : 3000)
        : aklanBounds;
    if (!bounds) return;
    const maxZoom = town ? 12 : closeUp ? 17 : 14;
    if (!focus || focus.n === 0) {
      // WebKit can mount Leaflet before the lazy page styles set the map height.
      const frame = requestAnimationFrame(() => {
        map.invalidateSize({ pan: false });
        map.fitBounds(bounds, { ...fitPadding(), maxZoom, animate: false });
      });
      return () => cancelAnimationFrame(frame);
    }
    map.flyToBounds(bounds, { ...fitPadding(), maxZoom, duration: 0.8 });
  }, [focus, map]);

  return null;
}

/**
 * Render sourced pins for the visible layers.
 * @param props.layers - Current map visibility by layer.
 * @param props.onPick - Open the facility card and focus its location.
 */
function FacilityMarkers({
  layers,
  onPick,
}: {
  layers: Record<LayerId, boolean>;
  onPick: (place: Facility) => void;
}) {
  return (
    <>
      {facilities.map(
        place =>
          place.pin &&
          layers[place.layer] && (
            <Marker
              key={place.id}
              position={[place.pin.lat, place.pin.lon]}
              title={place.name}
              alt={place.name}
              icon={place.layer === 'townHalls' ? hallIcon : healthIcon}
              zIndexOffset={400}
              eventHandlers={{
                click: () => onPick(place),
                keydown: e => {
                  if (
                    e.originalEvent.key === 'Enter' ||
                    e.originalEvent.key === ' '
                  ) {
                    e.originalEvent.preventDefault();
                    onPick(place);
                  }
                },
              }}
            />
          )
      )}
    </>
  );
}

/** Places to stay, grouped with leaflet.markercluster. */
function StayClusters({
  groups,
  onSelect,
}: {
  groups: StayGroup[];
  onSelect: (key: string) => void;
}) {
  const map = useMap();
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 48,
      spiderfyOnMaxZoom: true,
      // Count establishments, not pins: one pin can hold several.
      iconCreateFunction: c =>
        clusterIcon(
          c
            .getAllChildMarkers()
            .reduce(
              (sum, m) => sum + ((m.options as { count?: number }).count ?? 1),
              0
            )
        ),
    });
    groups.forEach(g => {
      const marker = L.marker([g.lat, g.lon], {
        icon: stayIcon(g.items.length),
        title:
          g.items.length === 1
            ? g.items[0].name
            : `${g.items.length} places to stay`,
        keyboard: true,
      });
      (marker.options as { count?: number }).count = g.items.length;
      marker.on('click', () => onSelectRef.current(g.key));
      cluster.addLayer(marker);
    });
    map.addLayer(cluster);
    return () => {
      map.removeLayer(cluster);
    };
  }, [groups, map]);

  return null;
}

/* -------------------------------------------------------------------------- */
/* Selected place card                                                        */
/* -------------------------------------------------------------------------- */

interface CardContent {
  title: string;
  meta: string;
  description?: ReactNode;
  zoomLabel?: string;
  photo?: { src: string; title: string; credit: string };
  link?: { to: string; label: string };
  extra?: ReactNode;
}

const describe = (
  s: Selection,
  weather: Record<string, MunicipalityWeather> | null
): CardContent | null => {
  switch (s.kind) {
    case 'facility': {
      const f = s.place;
      return {
        title: f.name,
        meta: facilityType(f) + ' · ' + f.town.name,
        description: f.address,
        extra: <FacilityDetails place={f} />,
        zoomLabel: f.pin ? 'Zoom to place' : 'Zoom to town',
        link: {
          to: '/government/municipalities/' + f.town.slug,
          label: 'Town directory',
        },
      };
    }
    case 'town': {
      const t = townBySlug(s.slug);
      if (!t) return null;
      const w = weather?.[t.slug];
      return {
        title: t.name,
        meta: 'Town',
        description: (
          <>
            {t.population ? (
              `${t.population.toLocaleString()} people (${t.populationYear} census).`
            ) : (
              <NotListed label='Population not listed yet' />
            )}
            {w && (
              <>
                {' '}
                Now {w.temperature}°C, {sentenceCase(w.condition).toLowerCase()}
                .
              </>
            )}
          </>
        ),
        photo: t.photo && {
          src: t.photo.src,
          title: t.photo.title,
          credit: photoCredit(t.photo),
        },
        link: { to: `/tourism/${t.slug}`, label: `${t.name} page` },
      };
    }
    case 'spot': {
      const p = spots.find(x => x.id === s.id);
      if (!p) return null;
      return {
        title: p.name,
        meta: [p.town?.name, 'Tourist spot'].filter(Boolean).join(' · '),
        description: p.notes,
        photo: p.photo && {
          src: p.photo.src,
          title: p.photo.title,
          credit: photoCredit(p.photo),
        },
        link: p.town && {
          to: `/tourism/${p.town.slug}`,
          label: `${p.town.name} page`,
        },
      };
    }
    case 'airport': {
      const a = airports.find(x => x.slug === s.slug);
      if (!a) return null;
      return {
        title: a.shortName ?? a.name,
        meta: [a.town?.name, `Airport (${a.iata})`].filter(Boolean).join(' · '),
        description: a.shortName ? a.name : undefined,
        photo: a.photo && {
          src: a.photo.src,
          title: a.photo.title,
          credit: photoCredit(a.photo),
        },
        link: { to: `/tourism/getting-here/${a.slug}`, label: 'Airport page' },
      };
    }
    case 'stay': {
      const g = stayGroups.find(x => x.key === s.key);
      if (!g) return null;
      const first = g.items[0];
      const area = first.area === 'boracay' ? 'boracay' : 'mainland';
      const precise = g.items.every(i => i.geocodePrecision === 'exact');
      return {
        title:
          g.items.length === 1
            ? first.name
            : `${g.items.length} places to stay here`,
        meta: [first.municipality, 'Place to stay'].filter(Boolean).join(' · '),
        description:
          g.items.length === 1
            ? first.address
            : 'Their published addresses only name this area, so they share one pin.',
        extra:
          g.items.length > 1 ? (
            <ul className='max-h-40 divide-y divide-ba-line overflow-y-auto rounded-xl border border-ba-line'>
              {g.items.map(i => (
                <li key={`${i.name}-${i.address}`} className='px-3 py-2'>
                  <p className='text-[13px] font-semibold text-ba-ink'>
                    {i.name}
                  </p>
                  <p className='text-[12px] text-ba-muted'>{i.address}</p>
                </li>
              ))}
            </ul>
          ) : !precise ? (
            <p className='text-[12px] text-ba-faint'>
              Placed by {first.geocodePrecision}; the published address is not
              more precise.
            </p>
          ) : undefined,
        link: {
          to: `/tourism/accommodations/${area}`,
          label: 'All places to stay',
        },
      };
    }
    case 'point':
      return {
        title: s.label,
        meta: 'Shared location',
        description: `${s.lat.toFixed(5)}, ${s.lon.toFixed(5)}`,
      };
  }
};

const SelectedCard: FC<{
  content: CardContent;
  onZoom: () => void;
  onClose: () => void;
}> = ({ content, onZoom, onClose }) => (
  <article className='relative overflow-hidden rounded-2xl border border-ba-line bg-white'>
    <button
      type='button'
      onClick={onClose}
      aria-label='Close'
      className='absolute top-2.5 right-2.5 z-10 flex size-8 items-center justify-center rounded-full bg-white/95 text-ba-ink shadow-sm hover:bg-white'
    >
      <XIcon className='size-4' aria-hidden='true' />
    </button>
    {content.photo && (
      <img
        src={content.photo.src}
        alt={content.photo.title}
        title={content.photo.credit}
        className='h-[130px] w-full object-cover'
      />
    )}
    <div className='flex flex-col gap-1.5 p-4'>
      <h2 className='pr-8 text-[18px] leading-snug font-bold text-ba-ink'>
        {content.title}
      </h2>
      <p className='text-[13px] text-ba-muted'>{content.meta}</p>
      {content.description && (
        <p className='text-[14px] leading-5 text-ba-muted'>
          {content.description}
        </p>
      )}
      {content.extra}
      <div className='mt-2 grid grid-cols-2 gap-2'>
        <button
          type='button'
          onClick={onZoom}
          className={cn(buttonPrimary, 'px-3 py-2.5 text-[14px]')}
        >
          <NavigationIcon className='size-4' aria-hidden='true' />
          {content.zoomLabel ?? 'Zoom to place'}
        </button>
        {content.link ? (
          <Link
            to={content.link.to}
            className={cn(buttonSecondary, 'truncate px-3')}
          >
            <span className='truncate'>{content.link.label}</span>
          </Link>
        ) : (
          <span />
        )}
      </div>
      {content.photo && (
        <p className='mt-1 text-[11px] leading-4 text-ba-faint'>
          {content.photo.credit}
        </p>
      )}
    </div>
  </article>
);

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function MapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const browseHealth = searchParams.get('directory') === 'health';
  const [map, setMap] = useState<L.Map | null>(null);

  const [selection, setSelection] = useState<Selection | null>(() =>
    selectionFromParams(searchParams)
  );
  const [focus, setFocus] = useState<{ sel: Selection; n: number } | null>(
    () => (selection ? { sel: selection, n: 0 } : null)
  );

  const [layers, setLayers] = useState<Record<LayerId, boolean>>({
    spots: true,
    stays: true,
    airports: true,
    outlines: true,
    weather: false,
    townHalls:
      selection?.kind === 'facility' && selection.place.layer === 'townHalls',
    health:
      browseHealth ||
      (selection?.kind === 'facility' && selection.place.layer === 'health'),
  });

  // A link can change while this page is already mounted.
  const selectionRef = useRef(selection);
  selectionRef.current = selection;
  useEffect(() => {
    const sel = selectionFromParams(searchParams);
    const current = selectionRef.current;
    if (selectionKey(sel) === selectionKey(current)) return;
    if (
      !sel &&
      (current?.kind === 'spot' ||
        current?.kind === 'airport' ||
        current?.kind === 'stay')
    )
      return;
    setSelection(sel);
    if (sel?.kind === 'facility')
      setLayers(l => ({ ...l, [sel.place.layer]: true }));
    if (sel) setFocus(f => ({ sel, n: (f?.n ?? 0) + 1 }));
  }, [searchParams]);
  const [weather, setWeather] = useState<Record<
    string,
    MunicipalityWeather
  > | null>(null);
  const [weatherState, setWeatherState] = useState<WeatherState>('idle');

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeHit, setActiveHit] = useState(0);
  const hits = useMemo(() => searchPlaces(query), [query]);

  const [you, setYou] = useState<L.LatLng | null>(null);
  const [locateFailed, setLocateFailed] = useState(false);

  // Weather loads only when its layer is first switched on.
  useEffect(() => {
    if (!layers.weather || weatherState !== 'idle') return;
    setWeatherState('loading');
    fetchAllMunicipalitiesWeather()
      .then(data => {
        setWeather(data);
        setWeatherState(Object.keys(data).length > 0 ? 'ready' : 'error');
      })
      .catch(() => setWeatherState('error'));
  }, [layers.weather, weatherState]);

  const select = useCallback(
    (sel: Selection | null, opts: { focus?: boolean } = {}) => {
      setSelection(sel);
      if (sel && opts.focus) setFocus(f => ({ sel, n: (f?.n ?? 0) + 1 }));
      if (sel?.kind === 'facility')
        setLayers(l => ({ ...l, [sel.place.layer]: true }));
      setSearchParams(
        prev => {
          const next = new URLSearchParams(prev);
          ['town', 'municipality', 'lat', 'lon', 'label', 'facility'].forEach(
            k => next.delete(k)
          );
          if (sel?.kind === 'facility') next.set('facility', sel.place.id);
          if (sel?.kind === 'town') next.set('town', sel.slug);
          if (sel?.kind === 'point') {
            next.set('lat', String(sel.lat));
            next.set('lon', String(sel.lon));
            next.set('label', sel.label);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const pickFacility = (place: Facility) =>
    select({ kind: 'facility', place }, { focus: true });

  const chooseHit = (i: number) => {
    const hit = hits[i];
    if (!hit) return;
    const layerFor: Partial<Record<Selection['kind'], LayerId>> = {
      spot: 'spots',
      stay: 'stays',
      airport: 'airports',
    };
    const layer = layerFor[hit.selection.kind];
    if (layer) setLayers(l => ({ ...l, [layer]: true }));
    select(hit.selection, { focus: true });
    setQuery('');
    setSearchOpen(false);
  };

  /* Town outlines ---------------------------------------------------------- */

  const selectedTown = selection?.kind === 'town' ? selection.slug : null;
  const selectedTownRef = useRef(selectedTown);
  selectedTownRef.current = selectedTown;
  const selectRef = useRef(select);
  selectRef.current = select;
  const geoRef = useRef<L.GeoJSON | null>(null);

  const townStyle = useCallback((feature?: Feature): PathOptions => {
    const slug = (feature?.properties as { slug?: string } | undefined)?.slug;
    const active = slug === selectedTownRef.current;
    return {
      color: active ? '#4f7a28' : '#ffffff',
      weight: active ? 2.5 : 1.5,
      fillColor: active ? '#bcd99f' : '#e6f0d9',
      fillOpacity: active ? 0.9 : 0.72,
    };
  }, []);

  useEffect(() => {
    geoRef.current?.setStyle(townStyle);
    if (selectedTown)
      geoRef.current?.eachLayer(l => {
        const f = (l as L.Polygon).feature as Feature | undefined;
        if ((f?.properties as { slug?: string })?.slug === selectedTown)
          (l as L.Polygon).bringToFront();
      });
  }, [selectedTown, townStyle]);

  const onEachTown = useCallback(
    (feature: Feature, layer: Layer) => {
      const slug = (feature.properties as { slug: string }).slug;
      layer.on({
        click: () => selectRef.current({ kind: 'town', slug }),
        mouseover: (e: LeafletMouseEvent) => {
          if (slug !== selectedTownRef.current)
            (e.target as L.Path).setStyle({ fillColor: '#d3e6bf' });
        },
        mouseout: (e: LeafletMouseEvent) =>
          (e.target as L.Path).setStyle(townStyle(feature)),
      });
    },
    [townStyle]
  );

  /* Derived ---------------------------------------------------------------- */

  const card = selection ? describe(selection, weather) : null;

  // A second pick can interrupt smooth scrolling from the directory.
  const cardRef = useRef<HTMLDivElement>(null);
  const currentKey = selectionKey(selection);
  useEffect(() => {
    if (!currentKey) return;
    const frame = requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({
        block: 'nearest',
        behavior: focus?.sel.kind === 'facility' ? 'instant' : 'smooth',
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [currentKey, focus]);
  const pinPosition =
    selection && selection.kind !== 'town' ? positionOf(selection) : null;
  const showLabels =
    layers.outlines || (layers.weather && weatherState === 'ready');

  const layerStatus = (id: LayerRow['id']): ReactNode => {
    if (id === 'weather') {
      if (weatherState === 'loading') return 'Loading…';
      if (weatherState === 'error') return 'Not available right now';
      if (weatherState === 'ready')
        return `${Object.keys(weather ?? {}).length}`;
      return null;
    }
    return LAYER_ROWS.find(r => r.id === id)?.count;
  };

  /* Render ----------------------------------------------------------------- */

  return (
    <div className='relative isolate flex flex-col bg-white md:block md:h-[calc(100svh-114px)] md:min-h-[680px]'>
      {/* Map */}
      <div className='relative order-2 h-[62svh] min-h-[380px] md:absolute md:inset-0 md:h-auto md:min-h-0'>
        <MapContainer
          ref={setMap}
          center={[11.65, 122.3]}
          zoom={10}
          minZoom={8}
          zoomSnap={0.5}
          zoomControl={false}
          scrollWheelZoom
          attributionControl
          className='ba-map size-full'
        >
          <TileLayer
            className='ba-basemap'
            attribution='Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · Town outlines: BetterAklan boundary data'
            url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          />
          {layers.outlines && (
            <GeoJSON
              ref={geoRef}
              data={boundaries}
              style={townStyle}
              onEachFeature={onEachTown}
            />
          )}
          {showLabels &&
            towns.map(t => {
              const w =
                layers.weather && weather?.[t.slug]
                  ? `${Math.round(weather[t.slug].temperature)}° ${sentenceCase(weather[t.slug].condition)}`
                  : undefined;
              return (
                <Marker
                  key={`${t.slug}-${layers.outlines}-${w ?? ''}`}
                  position={[t.lat, t.lon]}
                  icon={townLabelIcon(layers.outlines ? t.name : null, w)}
                  interactive={false}
                  keyboard={false}
                />
              );
            })}
          {layers.stays && (
            <StayClusters
              groups={stayGroups}
              onSelect={key => select({ kind: 'stay', key })}
            />
          )}
          {layers.spots &&
            spots.map(s => (
              <Marker
                key={s.id}
                position={[s.lat, s.lon]}
                icon={spotIcon}
                title={s.name}
                eventHandlers={{
                  click: () => select({ kind: 'spot', id: s.id }),
                }}
              />
            ))}
          {layers.airports &&
            airports.map(a => (
              <Marker
                key={a.slug}
                position={[a.lat, a.lon]}
                icon={airportIcon}
                title={a.name}
                zIndexOffset={200}
                eventHandlers={{
                  click: () => select({ kind: 'airport', slug: a.slug }),
                }}
              />
            ))}
          <FacilityMarkers layers={layers} onPick={pickFacility} />
          {pinPosition && card && (
            <Marker
              key={selectionKey(selection)}
              position={pinPosition}
              icon={selectedIcon(card.title)}
              interactive={false}
              zIndexOffset={1000}
            />
          )}
          {you && (
            <Marker position={you} icon={youAreHereIcon} interactive={false} />
          )}
          <MapEffects
            focus={focus}
            onLocate={latlng => {
              setYou(latlng);
              setLocateFailed(!latlng);
            }}
          />
        </MapContainer>

        {/* Map controls (top right) */}
        <div className='absolute top-3 right-3 z-[800] flex flex-col gap-2 md:top-6 md:right-6'>
          <div className='flex flex-col overflow-hidden rounded-xl bg-white shadow-[0_2px_8px_rgba(10,23,51,0.15)]'>
            <button
              type='button'
              onClick={() => map?.zoomIn()}
              aria-label='Zoom in'
              className='flex size-10 items-center justify-center text-ba-ink hover:bg-ba-surface'
            >
              <PlusIcon className='size-[18px]' aria-hidden='true' />
            </button>
            <span className='mx-2 h-px bg-ba-line' aria-hidden='true' />
            <button
              type='button'
              onClick={() => map?.zoomOut()}
              aria-label='Zoom out'
              className='flex size-10 items-center justify-center text-ba-ink hover:bg-ba-surface'
            >
              <MinusIcon className='size-[18px]' aria-hidden='true' />
            </button>
          </div>
          <button
            type='button'
            onClick={() => {
              setLocateFailed(false);
              map?.locate({ setView: true, maxZoom: 14 });
            }}
            aria-label='Show where I am'
            title='Show where I am'
            className='flex size-10 items-center justify-center rounded-xl bg-white text-ba-ink shadow-[0_2px_8px_rgba(10,23,51,0.15)] hover:bg-ba-surface'
          >
            <LocateFixedIcon className='size-[18px]' aria-hidden='true' />
          </button>
          <button
            type='button'
            onClick={() => map?.flyToBounds(aklanBounds, fitPadding())}
            aria-label='Show all of Aklan'
            title='Show all of Aklan'
            className='flex size-10 items-center justify-center rounded-xl bg-white text-ba-ink shadow-[0_2px_8px_rgba(10,23,51,0.15)] hover:bg-ba-surface'
          >
            <Maximize2Icon className='size-[17px]' aria-hidden='true' />
          </button>
        </div>
        {locateFailed && (
          <p
            role='status'
            className='absolute top-3 right-16 z-[800] max-w-[220px] rounded-lg bg-ba-navy px-3 py-2 text-[13px] text-white shadow md:top-6 md:right-20'
          >
            Your location isn’t available. Check that location is allowed for
            this site.
          </p>
        )}
      </div>

      {/* Panel: one floating card on desktop; split around the map on phones */}
      <div className='contents md:absolute md:top-6 md:left-6 md:z-[900] md:block md:max-h-[calc(100%-48px)] md:w-[400px] md:overflow-y-auto md:rounded-[20px] md:bg-white md:p-5 md:shadow-[0_12px_32px_rgba(10,23,51,0.18)]'>
        <div className='relative order-1 flex flex-col gap-3 px-4 pt-5 pb-4 md:p-0'>
          <Breadcrumbs items={[{ label: 'Map' }]} className='text-[13px]' />
          <div>
            <h1 className='text-[24px] leading-tight font-bold text-ba-ink'>
              Map of Aklan
            </h1>
            <p className='mt-1 text-[14px] leading-5 text-ba-muted'>
              Find town halls, health facilities, sights, stays and airports.
            </p>
          </div>
          <div className='relative'>
            <label className='relative block'>
              <span className='sr-only'>Search a place, office or town</span>
              <SearchIcon
                className='pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-ba-faint'
                aria-hidden='true'
              />
              <input
                type='search'
                role='combobox'
                aria-expanded={searchOpen && query.trim().length >= 2}
                aria-activedescendant={
                  searchOpen && hits[activeHit] ? hits[activeHit].id : undefined
                }
                aria-controls='map-search-results'
                aria-autocomplete='list'
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  setActiveHit(0);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
                onKeyDown={e => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveHit(i => Math.min(i + 1, hits.length - 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveHit(i => Math.max(i - 1, 0));
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    chooseHit(activeHit);
                  } else if (e.key === 'Escape') {
                    setQuery('');
                    setSearchOpen(false);
                  }
                }}
                placeholder='Search a place, office or town'
                className='h-11 w-full rounded-[10px] border border-ba-line bg-white pr-3 pl-10 text-[15px] text-ba-ink placeholder:text-ba-faint focus:border-ba-blue focus:ring-2 focus:ring-ba-blue/20 focus:outline-none'
              />
            </label>
            {searchOpen && query.trim().length >= 2 && (
              <ul
                id='map-search-results'
                role='listbox'
                className='absolute inset-x-0 top-full z-[1200] mt-1 max-h-80 overflow-y-auto rounded-xl border border-ba-line bg-white py-1 shadow-[0_8px_24px_rgba(10,23,51,0.16)]'
              >
                {hits.length === 0 ? (
                  <li className='px-3.5 py-3 text-[14px] text-ba-muted'>
                    Nothing found for “{query.trim()}”.{' '}
                    <NotListed label='Missing a place?' />
                  </li>
                ) : (
                  hits.map((hit, i) => (
                    <li
                      key={hit.id}
                      id={hit.id}
                      role='option'
                      aria-selected={i === activeHit}
                    >
                      <button
                        type='button'
                        onMouseDown={e => e.preventDefault()}
                        onClick={() => chooseHit(i)}
                        className={cn(
                          'flex w-full flex-col items-start px-3.5 py-2 text-left',
                          i === activeHit
                            ? 'bg-ba-blue-weak'
                            : 'hover:bg-ba-surface'
                        )}
                      >
                        <span className='text-[14px] font-semibold text-ba-ink'>
                          {hit.label}
                        </span>
                        <span className='text-[12px] text-ba-muted'>
                          {hit.meta}
                        </span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
        </div>

        <section
          aria-labelledby='map-layers'
          className='order-4 px-4 pt-5 pb-8 md:px-0 md:pt-4 md:pb-0'
        >
          <h2
            id='map-layers'
            className='text-[12px] font-bold tracking-[0.96px] text-ba-faint uppercase'
          >
            Show on map
          </h2>
          <ul className='mt-1.5 flex flex-col'>
            {LAYER_ROWS.map(row => {
              const Icon = row.icon;
              const status = layerStatus(row.id);
              return (
                <li
                  key={row.id}
                  className='flex min-h-11 items-center gap-3 py-1 md:min-h-10 md:py-0.5'
                >
                  <span
                    className='flex size-[30px] shrink-0 items-center justify-center rounded-full text-white'
                    style={{ backgroundColor: row.color }}
                    aria-hidden='true'
                  >
                    <Icon className='size-[15px]' />
                  </span>
                  <span className='min-w-0 flex-1 text-[15px] font-medium text-ba-ink'>
                    {row.label}
                  </span>
                  {status !== null && status !== undefined && (
                    <span
                      className={cn(
                        'text-right text-[13px] font-semibold text-ba-muted tabular-nums',
                        typeof status === 'string' &&
                          isNaN(Number(status)) &&
                          'max-w-[110px] text-[12px] leading-4 font-medium'
                      )}
                    >
                      {status}
                    </span>
                  )}
                  <Switch
                    label={`Show ${row.label.toLowerCase()}`}
                    checked={layers[row.id]}
                    onChange={() => {
                      if (
                        selection?.kind === 'facility' &&
                        selection.place.layer === row.id &&
                        layers[row.id]
                      )
                        select(null);
                      // Switching weather on again retries a failed load.
                      if (row.id === 'weather' && weatherState === 'error')
                        setWeatherState('idle');
                      setLayers(l => ({
                        ...l,
                        [row.id]: !l[row.id],
                      }));
                    }}
                  />
                </li>
              );
            })}
          </ul>
          <FacilityDirectory
            browseHealth={browseHealth}
            onPick={pickFacility}
          />
        </section>

        {/* On phones the card sits right under the map, before the layers */}
        <div ref={cardRef} className='order-3 scroll-m-4 px-4 pt-4 md:px-0'>
          {card ? (
            <SelectedCard
              content={card}
              onClose={() => select(null)}
              onZoom={() => selection && select(selection, { focus: true })}
            />
          ) : (
            <div className='flex items-start gap-3 rounded-2xl bg-ba-surface p-4'>
              <ArrowRightIcon
                className='mt-0.5 size-4 shrink-0 rotate-[-30deg] text-ba-blue'
                aria-hidden='true'
              />
              <p className='text-[14px] leading-5 text-ba-muted'>
                Tap a pin or a town to see it here, or search above. Share a
                town’s view with a link like{' '}
                <Link
                  to='/map?town=kalibo'
                  onClick={() =>
                    select({ kind: 'town', slug: 'kalibo' }, { focus: true })
                  }
                  className='font-semibold text-ba-blue hover:underline'
                >
                  /map?town=kalibo
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
