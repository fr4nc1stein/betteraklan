import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation, useSearchParams } from 'react-router-dom';

import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  CalendarX2Icon,
  ExternalLinkIcon,
  InfoIcon,
  CompassIcon,
  EllipsisVerticalIcon,
  LayersIcon,
  Minimize2Icon,
  PauseIcon,
  RouteIcon,
  PlayIcon,
  XIcon,
  LinkIcon,
  LocateFixedIcon,
  SearchIcon,
  Share2Icon,
  SlidersHorizontalIcon,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/Card';

import {
  advisoriesFor,
  townsWithLiveNotices,
  useAdvisories,
} from '@/lib/tourism/advisories';
import { DATE_STATUS_LABEL, overlaps } from '@/lib/tourism/festivalDates';
import { monthRange } from '@/lib/tourism/festivalDateText';
import {
  densityTier,
  emptyState,
  filterRecords,
  LAYER_LABEL,
  type Layer,
  type Rec,
  tierBounds,
  type Bounds,
  distanceKm,
  festivalsInMonth,
  formatDistance,
  hasNoDate,
  inBounds,
  type Point,
  sortByDistance,
} from '@/lib/tourism/explore';
import { findMunicipalityAt } from '@/lib/tourism/geo';
import {
  addStop,
  MAX_STOPS,
  moveStopInDays,
  parseTripDays,
  removeStop,
  serializeTripDays,
  setStopDay,
  type TripDays,
} from '@/lib/tourism/trip';
import { readSavedDays, saveTripDays } from '@/lib/tourism/tripStore';

import AklanMap3D, {
  type MapPin,
  type TourMove,
} from './components/AklanMap3D';
import EmptyState from './components/EmptyState';
import FestivalSeason from './components/FestivalSeason';
import FestivalStrip from './components/FestivalStrip';
import FiltersSheet from './components/FiltersSheet';
import LayerGlyph from './components/LayerGlyph';
import { LAYER_COLOR, LAYER_ICON, TOWN_COLOR } from './components/layerMeta';
import RecordCard from './components/RecordCard';
import SearchBar from './components/SearchBar';
import TourismImage from './components/TourismImage';
import TripTray from './components/TripTray';
import {
  AdvisoryKindPill,
  DatePill,
  LocationPill,
  Pill,
} from './components/StatusPills';
import { useBottomSheet, useMedia } from './components/useBottomSheet';
import { OPEN_TRIP_EVENT } from './components/tourismNav';
import ViewToggle from './components/ViewToggle';

import { displayName } from '@/lib/tourism/displayName';
import {
  GESTURE_HINT_MS,
  markGestureHintSeen,
  shouldShowGestureHint,
} from '@/lib/tourism/gestureHint';
import { recordPhoto } from '@/lib/tourism/placeCards';
import { phoneSheetSnap } from '@/lib/tourism/sheet';

import {
  ALL_RECORDS,
  COUNTS,
  SOURCES,
  TIER_COLOR,
} from './components/tourismData';
const BY_ID = new Map(ALL_RECORDS.map(r => [r.id, r]));
const KNOWN_IDS = new Set(BY_ID.keys());
// Town view centre: mean of the town's exactly located records (the town
// proper). Boundaries extend over the sea, so their middle can be offshore.
const TOWN_CENTRES = (() => {
  const sum = new Map<string, { lon: number; lat: number; n: number }>();
  for (const r of ALL_RECORDS) {
    if (r.placement !== 'exact' || !r.town || r.lat == null || r.lon == null)
      continue;
    const t = sum.get(r.town) ?? { lon: 0, lat: 0, n: 0 };
    sum.set(r.town, { lon: t.lon + r.lon, lat: t.lat + r.lat, n: t.n + 1 });
  }
  return new Map(
    [...sum].map(([slug, t]) => [
      slug,
      [t.lon / t.n, t.lat / t.n] as [number, number],
    ])
  );
})();
const MUNICIPALITIES = [...SOURCES.municipalities].sort((a, b) =>
  a.name.localeCompare(b.name)
);
const LAYERS: Layer[] = ['all', 'place', 'event', 'stay', 'product'];
const RESULTS_PAGE = 50;
// The date filter only appears once at least one festival has a sourced date.
const HAS_DATED = ALL_RECORDS.some(r => r.dateStatus !== 'unavailable');

const PLACEMENT_LABEL: Record<Rec['placement'], string> = {
  exact: 'Exact location',
  approximate: 'Approximate pin',
  none: 'Location unavailable',
};

const TOUR_STEP_MS = 5000;
const LAYERS_KEY = 'betteraklan:layers-minimized';
const RING_LEN = 2 * Math.PI * 21;
// Sea backdrop: soft wave lines, drawn once as an inline SVG.
const WAVES = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='24'%3E%3Cpath d='M0 12 Q15 2 30 12 T60 12 T90 12 T120 12' fill='none' stroke='%231D4FB0' stroke-width='1' stroke-opacity='.35'/%3E%3C/svg%3E")`;

const INTRO_KEY = 'betteraklan:explore-intro-played';
/** The entrance plays once per browser session and never with reduced motion. */
function introWanted(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return false;
  try {
    return sessionStorage.getItem(INTRO_KEY) !== '1';
  } catch {
    return false;
  }
}
// Fade up 12px; the second element starts 60ms after the first.
const rise = (i: number) => ({
  animation: `explore-rise var(--dur-slow) var(--ease-out-expo) ${i * 60}ms both`,
});

// Focus rings, pressed scale and balanced headings for the whole page.
const FOCUS_FX =
  'motion-safe:[&_button:not(:disabled):active]:scale-[.97] [&_:is(h1,h2,h3)]:text-balance [&_:is(a,button,input,select):focus-visible]:outline-2 [&_:is(a,button,input,select):focus-visible]:outline-offset-2 [&_:is(a,button,input,select):focus-visible]:outline-[#0b5cdb]';
// Phone layout (below Tailwind md) and its sheet at the bottom of the screen.
const PHONE_QUERY = '(max-width: 767px)';
const PHONE_PEEK_PX = 92;
const PHONE_SHEET_HEADER_PX = 48;
/** Room kept below the phone map for a bottom bar. The site's tourism layout
 * has none, so the map and sheet run to the bottom of the screen. */
const BOTTOM_BAR_PX = 0;

export default function TourismExplore() {
  const [params, setParams] = useSearchParams();
  const { advisories, status: advisoriesStatus } = useAdvisories();
  const q = params.get('q') ?? '';
  const town = params.get('town') ?? '';
  const layerParam = (params.get('layer') ?? 'all') as Layer;
  const layer: Layer = LAYERS.includes(layerParam) ? layerParam : 'all';
  const view = params.get('view') === 'list' ? 'list' : 'map';
  const sel = params.get('sel') ?? '';
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  // Phones (below md) get the map-first layout; see the phone block below.
  const phone = useMedia(PHONE_QUERY);

  // Replace (not push) so filter and view changes don't flood history.
  // Two updates in one tick (say, arrival effects) must build on each other,
  // not on the same stale params, so the latest URL is kept in a ref.
  const latestParams = useRef(params);
  latestParams.current = params;
  const update = useCallback(
    (patch: Record<string, string>) => {
      const next = new URLSearchParams(latestParams.current);
      Object.entries(patch).forEach(([k, v]) =>
        v ? next.set(k, v) : next.delete(k)
      );
      latestParams.current = next;
      setParams(next, { replace: true });
    },
    [setParams]
  );

  const filters = {
    q,
    town,
    layer,
    from: from || undefined,
    to: to || undefined,
  };
  const filtered = useMemo(
    () =>
      filterRecords(ALL_RECORDS, {
        q,
        town,
        layer,
        from: from || undefined,
        to: to || undefined,
      }),
    [q, town, layer, from, to]
  );
  // Near me: the visitor's position once tapped (kept on this device only).
  const [near, setNear] = useState<Point | null>(null);
  // Search this area: the view after the visitor moved the map, and the area
  // the list is limited to once they ask.
  const [movedTo, setMovedTo] = useState<Bounds | null>(null);
  const [area, setArea] = useState<Bounds | null>(null);
  const selected = ALL_RECORDS.find(r => r.id === sel) ?? null;
  // Its photo (the same one its map card shows), with the credit.
  const selectedPhoto = selected ? recordPhoto(selected) : null;
  const selectedPin = useMemo<MapPin | null>(
    () =>
      selected && selected.lat != null && selected.lon != null
        ? {
            id: selected.id,
            name: displayName(selected.name),
            lat: selected.lat,
            lon: selected.lon,
            color: LAYER_COLOR[selected.layer],
            layer: selected.layer,
            town: selected.town,
            approximate: selected.placement === 'approximate',
            label: `${LAYER_LABEL[selected.layer]} · ${PLACEMENT_LABEL[selected.placement]}`,
          }
        : null,
    [selected]
  );
  const townInfo = MUNICIPALITIES.find(m => m.slug === town) ?? null;
  const townNotices = townInfo ? advisoriesFor(townInfo.slug, advisories) : [];
  const empty =
    filtered.length === 0
      ? emptyState(
          ALL_RECORDS,
          filters,
          MUNICIPALITIES.find(m => m.slug === town)?.name ?? null
        )
      : null;
  const mapped = filtered.filter(
    (r): r is Rec & { lat: number; lon: number } =>
      r.lat != null && r.lon != null
  );

  // Client-only map display toggles (the Layer filter above still drives the list).
  const [hiddenLayers, setHiddenLayers] = useState<Layer[]>([]);
  // Notices layer: rings places in towns with a live, verified advisory.
  const [showNotices, setShowNotices] = useState(false);
  const noticeTowns = useMemo(
    () =>
      townsWithLiveNotices(
        MUNICIPALITIES.map(m => m.slug),
        advisories
      ),
    [advisories]
  );
  // Off: each municipality in its own colour. On: shade by record density.
  const [shade, setShade] = useState(false);
  const counts = useMemo(() => {
    const c = new Map<string, number>();
    filtered.forEach(r => r.town && c.set(r.town, (c.get(r.town) ?? 0) + 1));
    return c;
  }, [filtered]);
  const maxCount = Math.max(1, ...counts.values());
  const shown = mapped.filter(r => !hiddenLayers.includes(r.layer));
  const shownKey = shown.map(r => r.id).join();
  const pins = useMemo<MapPin[]>(
    () =>
      shown.map(r => ({
        id: r.id,
        name: r.name,
        lat: r.lat,
        lon: r.lon,
        color: LAYER_COLOR[r.layer],
        layer: r.layer,
        town: r.town,
        approximate: r.placement === 'approximate',
        label: LAYER_LABEL[r.layer],
        notice:
          showNotices &&
          r.layer === 'place' &&
          !!r.town &&
          noticeTowns.has(r.town),
        townName: r.townName,
        photo: recordPhoto(r),
      })),
    // shownKey captures every change to the pin list; notices add a ring.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shownKey, showNotices, noticeTowns]
  );
  const tierOf = (n: number) => (shade ? densityTier(n, maxCount) : 0);
  const townTier = useMemo(
    () =>
      new Map(
        MUNICIPALITIES.map(m => [
          m.slug,
          shade ? densityTier(counts.get(m.slug) ?? 0, maxCount) : 0,
        ])
      ),
    [counts, shade, maxCount]
  );
  // Legend: the tier under the pointer is highlighted.
  const [hoverTown, setHoverTown] = useState<string | null>(null);
  const hoverCount = hoverTown ? (counts.get(hoverTown) ?? 0) : 0;
  const hoverTier = hoverTown ? tierOf(hoverCount) : null;
  const tierRange = (t: number) => {
    const [lo, hi] = tierBounds(t, maxCount);
    return lo === hi ? `${hi}` : `${lo}–${hi}`;
  };

  // Guided tour: one stop per municipality, TOUR_STEP_MS each; paused by any
  // map gesture or a hidden tab; ends on a "Plan your trip" card.
  const [tour, setTour] = useState<{ step: number; paused: boolean } | null>(
    null
  );
  // 'done' after the last stop, 'skipped' when cut short; false hides the card.
  const [tourDone, setTourDone] = useState<false | 'done' | 'skipped'>(false);
  const stopTour = () => setTour(null);
  const [intro] = useState(introWanted);
  useEffect(() => {
    if (!intro) return;
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Storage blocked: the entrance may replay, which is harmless.
    }
  }, [intro]);
  const select = (id: string) => {
    stopTour();
    update({ sel: id });
  };

  const stepLeft = useRef(TOUR_STEP_MS);
  const stepStart = useRef(0);
  const goToStop = (step: number) => {
    stepLeft.current = TOUR_STEP_MS;
    setTour({ step, paused: false });
    update({ town: MUNICIPALITIES[step].slug, sel: '' });
  };
  // `tour=1` (the Overview's "Take the tour") starts the tour on arrival;
  // the param is dropped so a reload or a shared link doesn't restart it.
  useEffect(() => {
    if (params.get('tour') !== '1') return;
    stepLeft.current = TOUR_STEP_MS;
    setTour({ step: 0, paused: false });
    update({ tour: '', view: 'map', town: MUNICIPALITIES[0].slug, sel: '' });
    // Runs once on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const finishTour = (how: 'done' | 'skipped') => {
    setTour(null);
    update({ town: '', sel: '' });
    setTourDone(how);
  };
  const pauseTour = () => {
    setTour(t => {
      if (!t || t.paused) return t;
      stepLeft.current = Math.max(
        0,
        stepLeft.current - (performance.now() - stepStart.current)
      );
      return { ...t, paused: true };
    });
  };
  useEffect(() => {
    if (!tour || tour.paused) return;
    stepStart.current = performance.now();
    const id = window.setTimeout(() => {
      if (tour.step + 1 < MUNICIPALITIES.length) goToStop(tour.step + 1);
      else finishTour('done');
    }, stepLeft.current);
    return () => window.clearTimeout(id);
    // goToStop/finishTour only call setters and `update`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour?.step, tour?.paused]);
  useEffect(() => {
    const on = () => document.hidden && pauseTour();
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  const tourMove: TourMove | null = tour
    ? (['fly', 'orbit', 'tilt'] as const)[tour.step % 3]
    : null;
  const ctaRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (tourDone) ctaRef.current?.focus();
  }, [tourDone]);

  const [filtersOpen, setFiltersOpen] = useState(false);
  // The town card waits for the map to finish flying there (list view needs no wait).
  const [settledTown, setSettledTown] = useState<string | null>(null);
  useEffect(() => {
    if (!town || view !== 'map') return;
    // Fallback if the map never reports in (tiles down): show the card anyway.
    const id = window.setTimeout(() => setSettledTown(town), 2600);
    return () => window.clearTimeout(id);
  }, [town, view]);
  const cardReady = view === 'list' || settledTown === town;
  // On phones the map view shows details as a bottom sheet over the map.
  const sheet =
    view === 'map' && (selected !== null || (townInfo !== null && cardReady));

  // Long result lists push the details panel out of view on phones. After a
  // user picks a result below desktop width, bring the details into view and
  // move focus there so the change is noticed by touch and screen-reader users.
  const detailRef = useRef<HTMLElement>(null);
  const bs = useBottomSheet(sheet && !phone, `${sel}|${town}`, detailRef);
  // While the phone bottom sheet is up, keep focused elements from scrolling under it.
  useEffect(() => {
    if (!bs.visible) return;
    const root = document.documentElement;
    root.style.scrollPaddingBottom = `${bs.visible}px`;
    return () => {
      root.style.scrollPaddingBottom = '';
    };
  }, [bs.visible]);
  const prevSel = useRef(sel);
  useEffect(() => {
    if (
      sel &&
      sel !== prevSel.current &&
      window.matchMedia('(max-width: 1023px)').matches
    ) {
      detailRef.current?.focus({ preventScroll: true });
      if (view === 'list')
        detailRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
    }
    prevSel.current = sel;
  }, [sel, view]);

  // Render results in pages so a 600-row list stays usable on phones.
  // The selected row is always rendered, even when it sits past the page.
  const [pageSize, setPageSize] = useState(RESULTS_PAGE);
  useEffect(() => setPageSize(RESULTS_PAGE), [q, town, layer, from, to]);
  // The list: the filtered records, nearest first after Near me.
  const listed = useMemo(() => {
    const list = near ? sortByDistance(filtered, near) : filtered;
    return area ? list.filter(r => inBounds(r, area)) : list;
  }, [filtered, near, area]);
  const selIndex = listed.findIndex(r => r.id === sel);
  const visible = listed.slice(0, Math.max(pageSize, selIndex + 1));

  // Filter changes crossfade the list: the old results fade out over the new.
  const filterKey = `${q}|${town}|${layer}|${from}|${to}`;
  const lastVisible = useRef(visible);
  const lastKey = useRef(filterKey);
  const [ghost, setGhost] = useState<Rec[] | null>(null);
  useEffect(() => {
    if (lastKey.current === filterKey) return;
    lastKey.current = filterKey;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setGhost(lastVisible.current);
    const id = window.setTimeout(() => setGhost(null), 150);
    return () => window.clearTimeout(id);
  }, [filterKey]);
  useEffect(() => {
    lastVisible.current = visible;
  });

  // My trip: saved places by day, kept in the URL (`trip=id1,id2|id3`, days
  // split by "|") so the link itself is the shareable trip. Links from before
  // days existed have no "|" and open as Day 1.
  const tripDays = useMemo(
    () => parseTripDays(params.get('trip'), KNOWN_IDS),
    [params]
  );
  const tripIds = useMemo(() => tripDays.flat(), [tripDays]);
  const tripSet = useMemo(() => new Set(tripIds), [tripIds]);
  const route = useMemo(
    () =>
      tripDays.flatMap((d, day) =>
        d
          .map(id => BY_ID.get(id)!)
          .filter(r => r.lat != null && r.lon != null)
          .map(r => ({ id: r.id, lat: r.lat!, lon: r.lon!, day: day + 1 }))
      ),
    [tripDays]
  );
  // The trip is also remembered in this browser, but only when the visitor
  // changes it: opening someone's shared link never overwrites a saved trip.
  const setTrip = (days: TripDays) => {
    update({ trip: serializeTripDays(days) });
    saveTripDays(days);
  };
  // Opened without a trip link: pick up the trip saved on this device
  // (for example, stops saved from a town page).
  useEffect(() => {
    if (params.get('trip')) return;
    const saved = readSavedDays(KNOWN_IDS);
    if (saved.length) update({ trip: serializeTripDays(saved) });
    // Runs once on arrival; later changes come from setTrip.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const toggleSaved = (id: string) => {
    if (tripSet.has(id)) {
      setTrip(removeStop(tripDays, id));
      return;
    }
    if (tripIds.length >= MAX_STOPS) {
      showToast(
        `Your trip is full (${MAX_STOPS} stops). Remove one to add more.`
      );
      return;
    }
    setTrip(addStop(tripDays, id));
    showToast(
      `Added to My trip · ${tripIds.length + 1} stop${tripIds.length ? 's' : ''}`
    );
  };
  const [tripOpen, setTripOpen] = useState(false);
  const [fitRouteKey, setFitRouteKey] = useState(0);
  const [squash, setSquash] = useState<{ k: string; n: number } | null>(null);

  // Copy-link toast.
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null);
  const showToast = (text: string) =>
    setToast(t => ({ text, n: (t?.n ?? 0) + 1 }));
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Share a link: native share sheet on touch devices, copy + toast elsewhere.
  const shareLink = (url: string, copied: string) => {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (touch && navigator.share) {
      void navigator.share({ url }).catch(() => {});
      return;
    }
    navigator.clipboard
      ?.writeText(url)
      .then(() => showToast(copied))
      .catch(() =>
        showToast("Couldn't copy. Copy the link from the address bar.")
      );
  };

  // Filters sheet: count of active filters and a one-tap reset.
  const activeFilters =
    (town ? 1 : 0) + (layer !== 'all' ? 1 : 0) + (from || to ? 1 : 0);
  const clearAll = () => {
    stopTour();
    update({ town: '', layer: '', from: '', to: '', sel: '' });
  };

  // Near me: asks for location only when tapped; the position never leaves the
  // device. With a position, the list is sorted nearest first.
  const [locating, setLocating] = useState(false);
  const nearMe = () => {
    if (!navigator.geolocation) {
      showToast(
        "This browser can't share your location. Pick a municipality in Filters."
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocating(false);
        setNear({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        const slug = findMunicipalityAt(
          pos.coords.latitude,
          pos.coords.longitude,
          SOURCES.boundaries
        );
        if (!slug) {
          showToast(
            'You seem to be outside Aklan. The list is sorted nearest first.'
          );
          return;
        }
        stopTour();
        update({ town: slug, sel: '', view: 'map' });
        showToast(
          `Showing ${MUNICIPALITIES.find(m => m.slug === slug)?.name}, nearest first`
        );
      },
      err => {
        setLocating(false);
        showToast(
          err.code === err.PERMISSION_DENIED
            ? 'Location is off for this site. You can still pick a municipality in Filters.'
            : "We couldn't find your location. Try again, or pick a municipality in Filters."
        );
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 }
    );
  };

  // Map failure: fall back to the list automatically, with a way back.
  const [mapFailed, setMapFailed] = useState(false);

  // Layer panel minimize: remembered in this browser; phones start minimized.
  const [layersMin, setLayersMin] = useState(() => {
    try {
      const v = localStorage.getItem(LAYERS_KEY);
      if (v !== null) return v === '1';
    } catch {
      // Storage blocked: fall back to the screen-size default.
    }
    return window.matchMedia('(max-width: 639px)').matches;
  });
  const layersPillRef = useRef<HTMLButtonElement>(null);
  const layersMinRef = useRef<HTMLButtonElement>(null);
  const layersToggled = useRef(false);
  const setLayersMinimized = (v: boolean) => {
    layersToggled.current = true;
    setLayersMin(v);
    try {
      localStorage.setItem(LAYERS_KEY, v ? '1' : '0');
    } catch {
      // ignore
    }
  };
  // Keep keyboard focus on the control that replaced the one just pressed.
  useEffect(() => {
    if (!layersToggled.current) return;
    (layersMin ? layersPillRef : layersMinRef).current?.focus();
  }, [layersMin]);

  // Festival calendar: picking a month sets the date range and pulses its pins.
  const EVENTS = useMemo(
    () => ALL_RECORDS.filter(r => r.layer === 'event'),
    []
  );
  const [today] = useState(() => new Date());
  const [pulse, setPulse] = useState<{ ids: string[]; key: number } | null>(
    null
  );
  // Festival season slider: festivals per month (by recorded date or the
  // month the description names), January first.
  const seasonCounts = useMemo(
    () =>
      Array.from(
        { length: 12 },
        (_, i) => festivalsInMonth(ALL_RECORDS, i + 1, today).length
      ),
    [today]
  );
  const pickSeason = (month: number) => {
    stopTour();
    if (!month) {
      update({ from: '', to: '', sel: '' });
      return;
    }
    update({ ...monthRange(month, today), sel: '' });
    setPulse(p => ({
      ids: festivalsInMonth(ALL_RECORDS, month, today).map(e => e.id),
      key: (p?.key ?? 0) + 1,
    }));
  };
  const pickedMonth =
    from && to && from.endsWith('-01') && from.slice(0, 7) === to.slice(0, 7)
      ? from.slice(0, 7)
      : null;

  // List and map as one: hovering a card highlights its pin; tapping a pin
  // scrolls its card into view where the list scrolls on its own (desktop).
  const [hoverRec, setHoverRec] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const pinTapped = useRef(false);
  useEffect(() => {
    if (!sel || !pinTapped.current) return;
    pinTapped.current = false;
    const list = listRef.current;
    const card = list?.querySelector<HTMLElement>(
      `[data-rec="${CSS.escape(sel)}"]`
    );
    if (!list || !card || list.scrollHeight <= list.clientHeight) return;
    list.scrollTo({
      top: card.offsetTop - list.offsetTop - 12,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  }, [sel]);

  // Switching views: remember each view's page scroll, and morph between
  // them with a view transition where the browser supports it.
  const scrollMemory = useRef<Record<'map' | 'list', number | null>>({
    map: null,
    list: null,
  });
  const switchView = (next: 'map' | 'list') => {
    if (next === view) return;
    if (next === 'map') setMapFailed(false);
    scrollMemory.current[view] = window.scrollY;
    const apply = () => {
      flushSync(() => update({ view: next }));
      const y = scrollMemory.current[next];
      if (y !== null) window.scrollTo({ top: y });
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };
    if (
      doc.startViewTransition &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      doc.startViewTransition(apply);
    else apply();
  };

  // A floating toggle appears once the inline one scrolls out of sight.
  const toggleRef = useRef<HTMLDivElement>(null);
  const [toggleOffscreen, setToggleOffscreen] = useState(false);
  useEffect(() => {
    const el = toggleRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) =>
      setToggleOffscreen(!e.isIntersecting)
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ---- Phones (below md): map-first Explore ---------------------------------
  // The map fills the screen between a slim header and the bottom bar; results
  // and details live in a sheet over it. Tablets and desktops keep the layout
  // below this block unchanged.
  // The map fills the screen from its top edge down to the bottom bar.
  const phoneMapRef = useRef<HTMLDivElement>(null);
  const [mapTop, setMapTop] = useState(0);
  useLayoutEffect(() => {
    if (!phone) return;
    const measure = () => {
      const el = phoneMapRef.current;
      if (el)
        setMapTop(Math.round(el.getBoundingClientRect().top + window.scrollY));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [phone]);
  const phoneSheetRef = useRef<HTMLElement>(null);
  const showingDetail = selected !== null || (townInfo !== null && cardReady);
  const ps = useBottomSheet(
    phone,
    `${view}|${sel}|${town}|${cardReady}`,
    phoneSheetRef,
    {
      query: PHONE_QUERY,
      peekPx: PHONE_PEEK_PX,
      bottomPx: BOTTOM_BAR_PX,
      headerPx: PHONE_SHEET_HEADER_PX,
      initial: phoneSheetSnap(view, showingDetail),
      name: view === 'map' && showingDetail ? 'Details sheet' : 'Results sheet',
      // At full height the sheet stops at the map's top edge, under the header.
      topPx: mapTop || undefined,
    }
  );
  // A selection moves focus into the sheet, so it is noticed and reachable.
  const prevPhoneSel = useRef(sel);
  useEffect(() => {
    if (phone && sel && sel !== prevPhoneSel.current)
      phoneSheetRef.current?.focus({ preventScroll: true });
    prevPhoneSel.current = sel;
  }, [phone, sel]);
  const [legendOpen, setLegendOpen] = useState(false);
  const legendRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = legendRef.current;
    if (!d) return;
    if (legendOpen && !d.open) d.showModal();
    if (!legendOpen && d.open) d.close();
  }, [legendOpen]);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) =>
      e.key === 'Escape' && setMoreOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);
  // "Use two fingers to move the map": once per browser, touch screens only.
  const coarse = useMedia('(pointer: coarse)');
  const [hint, setHint] = useState(false);
  useEffect(() => {
    if (!phone || view !== 'map' || !shouldShowGestureHint(coarse, true))
      return;
    setHint(true);
    markGestureHintSeen();
  }, [phone, view, coarse]);
  // Its own timer, so a re-run of the effect above can't cancel it.
  useEffect(() => {
    if (!hint) return;
    const id = window.setTimeout(() => setHint(false), GESTURE_HINT_MS);
    return () => window.clearTimeout(id);
  }, [hint]);
  // The bottom bar's My trip opens the trip tray (here, or after navigating here).
  const location = useLocation();
  const tripHandled = useRef('');
  useEffect(() => {
    const open = () => setTripOpen(true);
    window.addEventListener(OPEN_TRIP_EVENT, open);
    return () => window.removeEventListener(OPEN_TRIP_EVENT, open);
  }, []);
  useEffect(() => {
    const st = location.state as { openTrip?: boolean } | null;
    if (st?.openTrip && tripHandled.current !== location.key) {
      tripHandled.current = location.key;
      setTripOpen(true);
    }
  }, [location]);

  const copyLink = () =>
    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => showToast('Link copied'))
      .catch(() =>
        showToast("Couldn't copy. Copy the link from the address bar.")
      );

  // ---- Shared pieces: the same elements in the phone and desktop layouts ----
  const mapEl = (
    <AklanMap3D
      intro={intro}
      boundaries={SOURCES.boundaries}
      townTier={townTier}
      tierColors={TIER_COLOR}
      colorMode={shade ? 'density' : 'town'}
      townColors={TOWN_COLOR}
      onHoverTown={setHoverTown}
      tourMove={tourMove}
      onUserMove={pauseTour}
      onAreaMoved={b => !tour && setMovedTo(b)}
      townCount={counts}
      town={town}
      pins={pins}
      selected={selectedPin}
      onTown={slug => {
        stopTour();
        update({ town: slug, sel: '' });
      }}
      onPin={id => {
        pinTapped.current = true;
        select(id);
      }}
      hoverId={hoverRec}
      pulse={pulse}
      townCentres={TOWN_CENTRES}
      route={route}
      fitRouteKey={fitRouteKey}
      onLoadError={() => {
        setMapFailed(true);
        update({ view: 'list' });
      }}
      onSettled={setSettledTown}
      onBackground={() => {
        stopTour();
        if (town || sel) update({ town: '', sel: '' });
      }}
      coverKey={phone ? ps.snap : undefined}
      padBottom={phone ? ps.visible : undefined}
    />
  );
  const tourControls = (
    <>
      {/* Tour controls: start, or pause/resume with a progress ring, and skip. */}
      <div className='absolute top-3 right-3 z-[500] flex items-center gap-2'>
        {tour && (
          <button
            type='button'
            onClick={() => finishTour('skipped')}
            className='surface-glass type-meta min-h-11 rounded-full px-3 font-semibold underline-offset-2 hover:underline'
          >
            Skip tour
          </button>
        )}
        {tour ? (
          <button
            type='button'
            aria-label={
              tour.paused
                ? `Resume tour, stop ${tour.step + 1} of ${MUNICIPALITIES.length}`
                : `Pause tour, stop ${tour.step + 1} of ${MUNICIPALITIES.length}`
            }
            onClick={() =>
              tour.paused ? setTour({ ...tour, paused: false }) : pauseTour()
            }
            className='bg-kapwa-bg-surface text-kapwa-text-strong relative flex h-12 w-12 items-center justify-center rounded-full shadow-elev-2'
          >
            <svg
              aria-hidden='true'
              viewBox='0 0 48 48'
              className='absolute inset-0 -rotate-90'
            >
              <circle
                cx='24'
                cy='24'
                r='21'
                fill='none'
                stroke='#D6E4FA'
                strokeWidth='3'
              />
              <circle
                key={tour.step}
                cx='24'
                cy='24'
                r='21'
                fill='none'
                stroke='#0b5cdb'
                strokeWidth='3'
                strokeLinecap='round'
                strokeDasharray={RING_LEN}
                style={
                  {
                    '--ring-len': RING_LEN,
                    animation: `tour-ring ${TOUR_STEP_MS}ms linear both`,
                    animationPlayState: tour.paused ? 'paused' : 'running',
                  } as React.CSSProperties
                }
              />
            </svg>
            {tour.paused ? (
              <PlayIcon aria-hidden='true' className='h-4 w-4' />
            ) : (
              <PauseIcon aria-hidden='true' className='h-4 w-4' />
            )}
          </button>
        ) : (
          <button
            type='button'
            onClick={() => {
              setTourDone(false);
              goToStop(0);
            }}
            className='bg-kapwa-bg-surface text-kapwa-text-strong inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold shadow-elev-2'
          >
            <PlayIcon aria-hidden='true' className='h-4 w-4' />
            Tour Aklan
          </button>
        )}
      </div>
    </>
  );
  const stopTitle = (
    <>
      {/* Stop title: cross-fades as the tour moves on. */}
      {tour && (
        <div className='pointer-events-none absolute top-[72px] left-1/2 z-[500] -translate-x-1/2 sm:top-3'>
          <p
            key={tour.step}
            aria-live='polite'
            className='surface-glass type-meta motion-safe:animate-[list-fade-in_var(--dur-base)_var(--ease-out-expo)_both] rounded-full px-3 py-1.5 font-semibold whitespace-nowrap'
          >
            <span className='text-kapwa-text-support'>
              {tour.step + 1}/{MUNICIPALITIES.length} ·{' '}
            </span>
            {MUNICIPALITIES[tour.step].name}
            {tour.paused ? ' · paused' : ''}
          </p>
        </div>
      )}
    </>
  );
  const planTrip = (
    <>
      {/* End of tour: next steps, no bookings. */}
      {tourDone && !tour && (
        <section
          aria-labelledby='plan-trip'
          className='surface-glass absolute inset-x-3 bottom-4 z-[510] p-4 motion-safe:animate-[explore-sheet-up_var(--dur-base)_var(--ease-out-expo)_both] sm:inset-x-auto sm:right-3 sm:w-80'
        >
          <div className='flex items-start justify-between gap-2'>
            <h3
              id='plan-trip'
              ref={ctaRef}
              tabIndex={-1}
              className='type-title outline-none'
            >
              <CompassIcon
                aria-hidden='true'
                className='text-kapwa-text-brand mr-1.5 inline h-5 w-5 align-[-3px]'
              />
              Plan your trip
            </h3>
            <button
              type='button'
              aria-label='Close'
              onClick={() => setTourDone(false)}
              className='-mt-2 -mr-2 flex h-11 w-11 items-center justify-center rounded-full'
            >
              <XIcon aria-hidden='true' className='h-4 w-4' />
            </button>
          </div>
          <p className='text-kapwa-text-support type-meta mt-1'>
            {tourDone === 'done'
              ? `You've seen all ${MUNICIPALITIES.length} municipalities. Next, look`
              : 'Look'}{' '}
            up where to stay and which festivals have dates.
          </p>
          <div className='mt-3 flex flex-wrap gap-2'>
            <button
              type='button'
              onClick={() => {
                setTourDone(false);
                update({ layer: 'stay', view: 'list', sel: '' });
              }}
              className='bg-kapwa-bg-brand-default text-kapwa-text-inverse min-h-11 rounded-control px-3 text-sm font-bold'
            >
              Places to stay
            </button>
            <button
              type='button'
              onClick={() => {
                setTourDone(false);
                update({ layer: 'event', view: 'list', sel: '' });
              }}
              className='border-kapwa-border-weak min-h-11 rounded-control border px-3 text-sm font-bold'
            >
              Festivals
            </button>
          </div>
        </section>
      )}
    </>
  );
  const legend = (
    <div
      role='group'
      aria-label='Map legend'
      className='border-kapwa-border-weak text-kapwa-text-support type-meta flex flex-wrap items-center gap-x-5 gap-y-2 border-t px-4 py-3'
    >
      {shade ? (
        <span className='flex flex-wrap items-center gap-1.5'>
          Fewer records
          {TIER_COLOR.slice(1).map((c, i) => {
            const t = i + 1;
            const on = hoverTier === t;
            return (
              <span
                key={c}
                title={`${tierRange(t)} records`}
                aria-hidden='true'
                className={`h-2.5 w-5 origin-bottom rounded-[2px] transition-transform duration-(--dur-fast) ease-out-expo ${on ? 'scale-y-[1.8] ring-2 ring-[#0b1b3f] ring-offset-1' : ''}`}
                style={{ background: c }}
              />
            );
          })}
          More
          {hoverTown && (
            <span className='text-kapwa-text-strong ml-1 font-semibold'>
              {MUNICIPALITIES.find(m => m.slug === hoverTown)?.name}:{' '}
              {hoverCount} record{hoverCount === 1 ? '' : 's'}
            </span>
          )}
        </span>
      ) : (
        <span className='flex w-full flex-wrap items-center gap-x-1'>
          <span className='text-kapwa-text-strong font-semibold'>
            Municipalities
          </span>
          {MUNICIPALITIES.map(m => (
            <button
              key={m.slug}
              type='button'
              onClick={() => {
                stopTour();
                update({ town: m.slug, sel: '' });
              }}
              aria-pressed={town === m.slug}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 transition-colors duration-(--dur-fast) ${hoverTown === m.slug || town === m.slug ? 'bg-kapwa-bg-brand-weak text-kapwa-text-strong font-semibold' : ''}`}
            >
              <span
                aria-hidden='true'
                className='h-3 w-3 rounded-[3px]'
                style={{ background: TOWN_COLOR[m.slug] }}
              />
              {m.name}
            </button>
          ))}
        </span>
      )}
      <span className='flex items-center gap-1.5'>
        <LayerGlyph layer='stay' hollow />
        Dashed outline = approximate location
      </span>
      {showNotices && noticeTowns.size > 0 && (
        <span className='flex items-center gap-1.5'>
          <span
            aria-hidden='true'
            className='border-kapwa-orange-700 h-4 w-4 rounded-full border-[3px]'
          />
          Orange ring = place in a town with an active notice
        </span>
      )}
      <span className='flex items-center gap-1.5'>
        <span
          aria-hidden='true'
          className='flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#0b5cdb] px-1 text-xs font-bold text-white shadow-elev-1'
        >
          12
        </span>
        Group of records, tap to expand
      </span>
      <span className='flex items-center gap-1.5'>
        <span
          aria-hidden='true'
          className='h-3 w-5 rounded-sm border-2 border-[#0b5cdb] bg-[#D6E4FA]'
        />
        Selected municipality
      </span>
    </div>
  );
  const mapFailedNote = (
    <>
      {mapFailed && view === 'list' && (
        <Card className='rounded-card p-0' hover={false}>
          <EmptyState
            tone='error'
            title="The map didn't load"
            body='Your connection may be slow, so we switched to the list. Everything is still here.'
            action={{
              label: 'Try the map again',
              onClick: () => switchView('map'),
            }}
          />
        </Card>
      )}
    </>
  );
  const resultsCard = (
    <Card
      className='overflow-hidden rounded-card p-0 [view-transition-name:explore-list]'
      hover={false}
    >
      <h2
        aria-live='polite'
        className='text-kapwa-text-strong border-kapwa-border-weak type-title border-b px-4 pt-4 pb-3'
      >
        {listed.length} record{listed.length === 1 ? '' : 's'}
        {area
          ? ' in this map area'
          : townInfo
            ? ` in ${townInfo.name}`
            : ' in Aklan'}
      </h2>
      {area && (
        <p className='border-kapwa-border-weak type-meta flex items-center justify-between gap-2 border-b px-4 py-1'>
          <span className='text-kapwa-text-strong inline-flex items-center gap-1.5 font-semibold'>
            <SearchIcon aria-hidden='true' className='h-4 w-4' />
            Only what is in the map area you searched
          </span>
          <button
            type='button'
            onClick={() => setArea(null)}
            className='text-kapwa-text-brand min-h-11 font-semibold hover:underline'
          >
            Clear
            <span className='sr-only'> map area</span>
          </button>
        </p>
      )}
      {area && listed.length === 0 && filtered.length > 0 && (
        <p className='text-kapwa-text-support type-body px-4 py-6 text-center'>
          Nothing here has a pin in that map area. Zoom out and search again, or
          clear the area.
        </p>
      )}
      {near && (
        <p className='border-kapwa-border-weak type-meta flex items-center justify-between gap-2 border-b px-4 py-1'>
          <span className='text-kapwa-text-strong inline-flex items-center gap-1.5 font-semibold'>
            <LocateFixedIcon aria-hidden='true' className='h-4 w-4' />
            Nearest to you first
          </span>
          <button
            type='button'
            onClick={() => setNear(null)}
            className='text-kapwa-text-brand min-h-11 font-semibold hover:underline'
          >
            Clear
            <span className='sr-only'> distance sort</span>
          </button>
        </p>
      )}
      {(layer === 'all' || layer === 'event') && (
        <FestivalStrip
          events={EVENTS}
          today={today}
          selected={pickedMonth}
          onOpen={id => {
            stopTour();
            update({ sel: id });
          }}
          onSelect={m => {
            update({ from: m?.from ?? '', to: m?.to ?? '', sel: '' });
            if (m)
              setPulse(p => ({
                ids: EVENTS.filter(e => overlaps(e, m.from, m.to)).map(
                  e => e.id
                ),
                key: (p?.key ?? 0) + 1,
              }));
          }}
        />
      )}
      {filtered.length === 0 ? (
        <EmptyState
          title={empty!.title}
          body={empty!.body}
          action={{
            label: empty!.action.label,
            onClick: () => update({ ...empty!.action.patch, sel: '' }),
          }}
        />
      ) : (
        <div className='relative'>
          <ul
            ref={listRef}
            key={filterKey}
            className='grid gap-3 p-3 motion-safe:animate-[list-fade-in_150ms_linear_both] sm:grid-cols-2 lg:max-h-[70vh] lg:overflow-y-auto'
          >
            {visible.map(r => (
              <li key={r.id}>
                <RecordCard
                  rec={r}
                  selected={sel === r.id}
                  onSelect={select}
                  saved={tripSet.has(r.id)}
                  onToggleSave={toggleSaved}
                  onHover={setHoverRec}
                  distance={
                    near && r.lat != null && r.lon != null
                      ? formatDistance(
                          distanceKm(r, near)!,
                          r.placement === 'approximate'
                        )
                      : undefined
                  }
                />
              </li>
            ))}
          </ul>
          {/* The previous results fade out over the new ones. */}
          {ghost && (
            <ul
              aria-hidden='true'
              inert
              className='pointer-events-none absolute inset-x-0 top-0 grid max-h-full gap-3 overflow-hidden p-3 animate-[list-fade-out_150ms_linear_both] sm:grid-cols-2'
            >
              {ghost.map(r => (
                <li key={r.id}>
                  <RecordCard rec={r} selected={false} onSelect={() => {}} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {visible.length < listed.length && (
        <div className='border-kapwa-border-weak border-t p-2'>
          <button
            type='button'
            onClick={() => setPageSize(s => s + RESULTS_PAGE)}
            className='text-kapwa-text-brand hover:bg-kapwa-bg-hover min-h-11 w-full rounded-control text-sm font-bold'
          >
            Show {Math.min(RESULTS_PAGE, listed.length - visible.length)} more (
            {listed.length - visible.length} left)
          </button>
        </div>
      )}
    </Card>
  );
  const detailContent = (
    <>
      {selected ? (
        <Card hover={false}>
          <CardContent className='space-y-3 p-5'>
            {selectedPhoto && (
              <div className='-mx-5 -mt-5 mb-1 overflow-hidden rounded-t-card'>
                <TourismImage image={selectedPhoto} layer={selected.layer} />
              </div>
            )}
            <p className='text-kapwa-text-muted type-meta font-semibold tracking-wider uppercase'>
              {LAYER_LABEL[selected.layer]}
            </p>
            <h2 className='text-kapwa-text-strong type-title'>
              {displayName(selected.name)}
            </h2>
            <p className='text-kapwa-text-support type-body'>
              {selected.description}
            </p>
            <dl className='type-meta space-y-2'>
              {selected.layer === 'event' && (
                <div className='flex flex-wrap items-center gap-2'>
                  <dt className='font-semibold'>Date</dt>
                  <dd>
                    <DatePill rec={selected} />
                  </dd>
                </div>
              )}
              <div className='flex flex-wrap items-center gap-2'>
                <dt className='font-semibold'>Location</dt>
                <dd className='flex flex-wrap items-center gap-2'>
                  <LocationPill placement={selected.placement} />
                  {selected.placementNote && (
                    <span className='text-kapwa-text-support'>
                      {selected.placementNote}
                    </span>
                  )}
                </dd>
              </div>
              {selected.location && (
                <div>
                  <dt className='inline font-semibold'>Location/barangay: </dt>
                  <dd className='inline'>{selected.location}</dd>
                </div>
              )}
              <div>
                <dt className='inline font-semibold'>Last checked: </dt>
                <dd className='inline'>
                  {selected.dates?.lastCheckedAt ?? 'Not recorded'}
                </dd>
              </div>
            </dl>
            {selected.dates?.sourceUrl && (
              <a
                href={selected.dates.sourceUrl}
                target='_blank'
                rel='noreferrer'
                className='text-kapwa-text-brand type-meta inline-flex items-center gap-1 font-semibold hover:underline'
              >
                Source{' '}
                <ExternalLinkIcon aria-hidden='true' className='h-3 w-3' />
              </a>
            )}
            <button
              type='button'
              onClick={() => update({ sel: '' })}
              className='text-kapwa-text-support type-meta block underline'
            >
              Clear selection
            </button>
          </CardContent>
        </Card>
      ) : null}

      {townInfo && cardReady && (
        <Card
          key={townInfo.slug}
          hover={false}
          className='rounded-card lg:motion-safe:animate-[explore-slide-in_var(--dur-base)_var(--ease-out-expo)_both]'
        >
          <CardContent className='space-y-4 p-5'>
            <div>
              <h2 className='text-kapwa-text-strong type-display'>
                {townInfo.name}
              </h2>
              <p className='text-kapwa-text-support type-meta font-semibold'>
                Municipality overview
              </p>
              {townInfo.overview && (
                <p className='text-kapwa-text-support type-body mt-2'>
                  {townInfo.overview.text}
                </p>
              )}
            </div>
            <ul className='divide-kapwa-border-weak border-kapwa-border-weak divide-y border-y'>
              {(['place', 'event', 'stay', 'product'] as const).map(k => {
                const n = ALL_RECORDS.filter(
                  r => r.town === townInfo.slug && r.layer === k
                ).length;
                const Icon = LAYER_ICON[k];
                return (
                  <li key={k}>
                    <button
                      type='button'
                      disabled={!n}
                      aria-pressed={layer === k}
                      onClick={() => update({ layer: k, sel: '' })}
                      className={`flex min-h-12 w-full items-center transition-colors duration-(--dur-fast) justify-between gap-3 rounded-control px-2 py-3 text-left enabled:hover:bg-kapwa-bg-hover disabled:cursor-default ${layer === k ? 'bg-kapwa-bg-brand-weak' : ''}`}
                    >
                      <span className='text-kapwa-text-strong flex items-center gap-3 font-bold'>
                        <Icon
                          aria-hidden='true'
                          className='text-kapwa-text-support h-6 w-6'
                        />
                        {LAYER_LABEL[k]}
                      </span>
                      <span className='text-kapwa-text-support type-meta'>
                        {n
                          ? `${n} record${n === 1 ? '' : 's'}`
                          : 'No records yet'}
                        {n ? (
                          <ArrowRightIcon
                            aria-hidden='true'
                            className='text-kapwa-text-brand ml-2 inline h-4 w-4'
                          />
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div>
              <h3 className='text-kapwa-text-strong type-title'>Notices</h3>
              {townNotices.length ? (
                <ul className='type-body mt-2 space-y-2'>
                  {townNotices.map(a => (
                    <li key={a.id}>
                      <AdvisoryKindPill kind={a.kind} />{' '}
                      <strong>{a.title}</strong> · {a.issuer} · published{' '}
                      {a.publishedAt}
                      {a.endsAt ? ` · until ${a.endsAt}` : ''}
                      <a
                        href={a.sourceUrl}
                        target='_blank'
                        rel='noreferrer'
                        className='text-kapwa-text-brand type-meta block hover:underline'
                      >
                        Source
                      </a>
                    </li>
                  ))}
                </ul>
              ) : advisoriesStatus === 'loading' ? (
                <p className='text-kapwa-text-support type-body mt-2'>
                  Checking for notices…
                </p>
              ) : (
                <p className='text-kapwa-text-support type-body mt-2'>
                  No verified notices published.
                </p>
              )}
              {advisoriesStatus === 'fallback' && (
                <p className='text-kapwa-text-muted type-meta mt-1'>
                  Live notices couldn’t be loaded. Showing the last published
                  list.
                </p>
              )}
            </div>
            <Link
              to={`/tourism/${townInfo.slug}`}
              className='text-kapwa-text-brand type-body inline-flex items-center gap-2 font-bold hover:underline'
            >
              View municipality page
              <ArrowRightIcon aria-hidden='true' className='h-4 w-4' />
            </Link>
          </CardContent>
        </Card>
      )}

      {!selected && !townInfo && (
        <p className='text-kapwa-text-support type-body'>
          Select a result on the map or in the list to see its details, source,
          and location precision.
        </p>
      )}
    </>
  );
  const sourcesSection = (
    <section
      aria-labelledby='sources-heading'
      className='bg-kapwa-bg-surface border-kapwa-border-weak space-y-5 rounded-card border p-5 shadow-elev-1 sm:p-6'
    >
      <div className='bg-kapwa-bg-brand-weak text-kapwa-text-strong type-body flex gap-3 rounded-panel p-4'>
        <InfoIcon
          aria-hidden='true'
          className='text-kapwa-text-brand mt-0.5 h-5 w-5 shrink-0'
        />
        <p>
          <strong>Listings only.</strong> BetterAklan shows published records.
          It does not take bookings or payments, and it does not guess dates.
          Check with the venue or organiser before you travel.
        </p>
      </div>
      <h2 id='sources-heading' className='text-kapwa-text-strong type-title'>
        Information and sources
      </h2>
      <div className='grid gap-4 md:grid-cols-3'>
        <div className='border-kapwa-border-weak space-y-2 rounded-panel border p-4'>
          <h3 className='text-kapwa-text-strong type-meta font-bold tracking-wide uppercase'>
            Where records come from
          </h3>
          <ul className='text-kapwa-text-support type-body space-y-3'>
            <li>
              Places, festivals and products:{' '}
              <a
                href='https://aklan.gov.ph/tourism/'
                target='_blank'
                rel='noreferrer'
                className='text-kapwa-text-brand hover:underline'
              >
                Aklan Provincial Government Tourism pages
              </a>
            </li>
            <li>
              Accommodation:{' '}
              <a
                href='https://aklan.gov.ph/tourism/accommodation/'
                target='_blank'
                rel='noreferrer'
                className='text-kapwa-text-brand hover:underline'
              >
                Provincial Government of Aklan
              </a>
            </li>
            <li>Municipality boundaries: BetterAklan boundary file</li>
          </ul>
        </div>
        <div className='border-kapwa-border-weak space-y-2 rounded-panel border p-4'>
          <h3 className='text-kapwa-text-strong type-meta font-bold tracking-wide uppercase'>
            Location precision
          </h3>
          <ul className='text-kapwa-text-support type-body space-y-3'>
            <li className='flex flex-col items-start gap-1'>
              <LocationPill placement='exact' />
              Pinned at the published address.
            </li>
            <li className='flex flex-col items-start gap-1'>
              <LocationPill placement='approximate' />
              Placed by area or municipality; not exact.
            </li>
            <li className='flex flex-col items-start gap-1'>
              <LocationPill placement='none' />
              Listed, but not on the map.
            </li>
          </ul>
        </div>
        <div className='border-kapwa-border-weak space-y-2 rounded-panel border p-4'>
          <h3 className='text-kapwa-text-strong type-meta font-bold tracking-wide uppercase'>
            Dates and notices
          </h3>
          <ul className='text-kapwa-text-support type-body space-y-3'>
            <li className='flex flex-col items-start gap-1'>
              <Pill tone='ok' icon={CalendarCheckIcon}>
                Confirmed date
              </Pill>
              Date from a cited source.
            </li>
            <li className='flex flex-col items-start gap-1'>
              <Pill tone='warn' icon={CalendarClockIcon}>
                Tentative · date
              </Pill>
              Source says the date may change.
            </li>
            <li className='flex flex-col items-start gap-1'>
              <Pill tone='none' icon={CalendarX2Icon}>
                {DATE_STATUS_LABEL.unavailable}
              </Pill>
              No source date. Never estimated.
            </li>
            <li>Notices appear only when verified, with issuer and source.</li>
          </ul>
        </div>
      </div>
      <p className='text-kapwa-text-muted type-meta'>
        Last checked: Not recorded. Map data &copy; OpenStreetMap contributors.
        Accommodation locations are geocoded from published addresses and may
        not be exact.
      </p>
    </section>
  );
  const tripTrayEl = (
    <TripTray
      open={tripOpen}
      onClose={() => setTripOpen(false)}
      days={tripDays.map(d => d.map(id => BY_ID.get(id)!))}
      onMove={(i, dir) => setTrip(moveStopInDays(tripDays, i, dir))}
      onSetDay={(id, day) => setTrip(setStopDay(tripDays, id, day))}
      onRemove={id => setTrip(removeStop(tripDays, id))}
      onClear={() => setTrip([])}
      onShowRoute={() => {
        setTripOpen(false);
        stopTour();
        if (view !== 'map') switchView('map');
        update({ town: '', sel: '' });
        setFitRouteKey(k => k + 1);
      }}
      onShare={() => {
        const url = new URL(window.location.pathname, window.location.origin);
        url.searchParams.set('trip', serializeTripDays(tripDays));
        url.searchParams.set('view', 'map');
        shareLink(url.toString(), 'Trip link copied');
      }}
    />
  );
  const filtersSheetEl = (extra?: ReactNode) => (
    <FiltersSheet
      open={filtersOpen}
      onClose={() => setFiltersOpen(false)}
      town={town}
      layer={layer}
      from={from}
      to={to}
      towns={MUNICIPALITIES}
      hasDated={HAS_DATED}
      resultCount={filtered.length}
      update={patch => {
        stopTour();
        update(patch);
      }}
      onClearAll={clearAll}
    >
      {extra}
    </FiltersSheet>
  );

  if (phone)
    return (
      <div className={`${FOCUS_FX} ba-explore relative`}>
        {/* Slim header: search with Near me, Filters, and a menu for Copy link and Share. */}
        <h1 className='sr-only'>Explore Aklan</h1>
        <div className='relative z-[20] flex items-center gap-2 px-3 py-2'>
          <div className='min-w-0 flex-1'>
            <SearchBar
              value={q}
              onChange={v => update({ q: v, sel: '' })}
              records={ALL_RECORDS}
              towns={MUNICIPALITIES}
              onPickRecord={r => {
                stopTour();
                update({ sel: r.id, town: r.town ?? '', q: '' });
              }}
              onPickTown={slug => {
                stopTour();
                update({ town: slug, sel: '', q: '' });
              }}
              onNearMe={nearMe}
              locating={locating}
            />
          </div>
          <button
            type='button'
            onClick={() => setFiltersOpen(true)}
            aria-haspopup='dialog'
            aria-label={
              activeFilters
                ? `Filters, ${activeFilters} active`
                : 'Filters, none active'
            }
            className='bg-kapwa-bg-surface border-kapwa-border-weak text-kapwa-text-strong relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border shadow-elev-1'
          >
            <SlidersHorizontalIcon aria-hidden='true' className='h-5 w-5' />
            {activeFilters > 0 && (
              <span
                aria-hidden='true'
                className='bg-kapwa-bg-brand-default text-kapwa-text-inverse absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs'
              >
                {activeFilters}
              </span>
            )}
          </button>
          <button
            type='button'
            onClick={() => setTripOpen(true)}
            aria-haspopup='dialog'
            aria-label={`My trip, ${tripIds.length} stop${tripIds.length === 1 ? '' : 's'}`}
            className='bg-kapwa-bg-surface border-kapwa-border-weak text-kapwa-text-strong relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border shadow-elev-1'
          >
            <RouteIcon aria-hidden='true' className='h-5 w-5' />
            {tripIds.length > 0 && (
              <span
                aria-hidden='true'
                className='bg-kapwa-bg-brand-default text-kapwa-text-inverse absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold'
              >
                {tripIds.length}
              </span>
            )}
          </button>
          <div ref={moreRef} className='relative shrink-0'>
            <button
              type='button'
              aria-label='Copy or share this view'
              aria-expanded={moreOpen}
              aria-controls='explore-more'
              onClick={() => setMoreOpen(o => !o)}
              className='bg-kapwa-bg-surface border-kapwa-border-weak text-kapwa-text-strong flex h-11 w-11 items-center justify-center rounded-full border shadow-elev-1'
            >
              <EllipsisVerticalIcon aria-hidden='true' className='h-5 w-5' />
            </button>
            {moreOpen && (
              <div
                id='explore-more'
                className='bg-kapwa-bg-surface border-kapwa-border-weak absolute top-full right-0 z-[600] mt-2 w-48 rounded-card border p-1 shadow-elev-3'
              >
                <button
                  type='button'
                  onClick={() => {
                    setMoreOpen(false);
                    copyLink();
                  }}
                  className='text-kapwa-text-strong type-body hover:bg-kapwa-bg-hover flex min-h-11 w-full items-center gap-2 rounded-control px-3 font-semibold'
                >
                  <LinkIcon aria-hidden='true' className='h-4 w-4' />
                  Copy link
                </button>
                <button
                  type='button'
                  onClick={() => {
                    setMoreOpen(false);
                    shareLink(window.location.href, 'Link copied');
                  }}
                  className='text-kapwa-text-strong type-body hover:bg-kapwa-bg-hover flex min-h-11 w-full items-center gap-2 rounded-control px-3 font-semibold'
                >
                  <Share2Icon aria-hidden='true' className='h-4 w-4' />
                  Share view
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Full-height map, from the header down to the bottom bar. The zoom
            controls and attribution sit above the sheet's peek row. */}
        <div
          ref={phoneMapRef}
          onPointerDown={() => hint && setHint(false)}
          className='relative isolate w-full overflow-hidden [&_.maplibregl-ctrl-bottom-right]:!mb-[96px] [&_.maplibregl-ctrl-group_button]:!h-11 [&_.maplibregl-ctrl-group_button]:!w-11'
          style={{
            height: `calc(100svh - ${mapTop}px - ${BOTTOM_BAR_PX}px - env(safe-area-inset-bottom, 0px))`,
            minHeight: 280,
          }}
        >
          {mapFailed ? (
            <div className='bg-kapwa-bg-surface-raised flex h-full items-center justify-center p-6'>
              {mapFailedNote}
            </div>
          ) : (
            mapEl
          )}

          {/* Layer chips, the Legend and Search this area: one scrolling row. */}
          <div
            role='group'
            aria-label='Map layers'
            className='absolute inset-x-0 top-2 z-[500] flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none]'
          >
            {(Object.keys(LAYER_COLOR) as (keyof typeof LAYER_COLOR)[]).map(
              k => {
                const on = !hiddenLayers.includes(k);
                return (
                  <button
                    key={k}
                    type='button'
                    aria-pressed={on}
                    onClick={() =>
                      setHiddenLayers(h =>
                        on ? [...h, k] : h.filter(x => x !== k)
                      )
                    }
                    className={`type-meta inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 font-semibold whitespace-nowrap shadow-elev-1 ${on ? 'bg-kapwa-bg-surface border-kapwa-border-brand text-kapwa-text-strong' : 'bg-kapwa-bg-surface-raised border-kapwa-border-weak text-kapwa-text-support'}`}
                  >
                    <LayerGlyph layer={k} hollow={!on} />
                    {LAYER_LABEL[k]}
                  </button>
                );
              }
            )}
            <button
              type='button'
              aria-haspopup='dialog'
              onClick={() => setLegendOpen(true)}
              className='bg-kapwa-bg-surface border-kapwa-border-weak text-kapwa-text-strong type-meta inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 font-semibold shadow-elev-1'
            >
              <InfoIcon aria-hidden='true' className='h-4 w-4' />
              Legend
            </button>
            {movedTo && !tour && (
              <button
                type='button'
                onClick={() => {
                  setArea(movedTo);
                  setMovedTo(null);
                  ps.setSnap('half');
                }}
                className='bg-kapwa-bg-surface border-kapwa-border-brand text-kapwa-text-brand type-meta inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 font-bold whitespace-nowrap shadow-elev-1'
              >
                <SearchIcon aria-hidden='true' className='h-4 w-4' />
                Search this area
              </button>
            )}
          </div>

          {/* The tour's controls sit under the chip row, clear of the compass. */}
          <div className='absolute top-12 right-14 left-0'>
            <div className='relative'>{tourControls}</div>
          </div>
          {stopTitle}
          {/* The end-of-tour card sits above the sheet. */}
          <div
            className='absolute inset-x-0'
            style={{ bottom: ps.visible + 8 }}
          >
            <div className='relative'>{planTrip}</div>
          </div>

          {hint && (
            <p
              role='status'
              className='type-body pointer-events-none absolute top-1/2 left-1/2 z-[520] w-max max-w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0b1b3f]/90 px-4 py-2.5 text-center font-semibold text-white shadow-elev-3 motion-safe:animate-[list-fade-in_var(--dur-base)_linear_both]'
            >
              Use two fingers to move the map
            </p>
          )}
        </div>

        {/* Results and details: a sheet over the map, above the bottom bar. */}
        <section
          ref={phoneSheetRef}
          tabIndex={-1}
          aria-label={selected ? 'Details' : 'Results'}
          data-map-cover=''
          style={ps.sheetStyle}
          className='bg-kapwa-bg-surface fixed inset-x-0 z-[35] flex flex-col rounded-t-card shadow-[0_-8px_24px_rgb(15_35_75/0.22)] outline-none transition-transform duration-(--dur-base) ease-out-expo motion-reduce:transition-none'
        >
          <button
            type='button'
            {...ps.handleProps}
            aria-expanded={ps.snap !== 'peek'}
            aria-controls='explore-sheet-body'
            className='flex h-11 w-full shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing'
          >
            <span
              aria-hidden='true'
              className='bg-kapwa-border-strong h-1.5 w-10 rounded-full'
            />
          </button>
          <div className='flex h-12 shrink-0 items-center justify-between gap-2 px-3'>
            <p
              aria-live='polite'
              className='text-kapwa-text-strong type-body min-w-0 truncate font-semibold'
            >
              {view === 'map' && selected
                ? displayName(selected.name)
                : `${listed.length} record${listed.length === 1 ? '' : 's'}${area ? ' in this map area' : townInfo ? ` in ${townInfo.name}` : ''}`}
            </p>
            <ViewToggle view={view} onChange={switchView} />
          </div>
          <div
            id='explore-sheet-body'
            inert={ps.bodyInert}
            style={ps.bodyStyle}
            className='space-y-3 overflow-y-auto overscroll-contain px-3 pb-3'
          >
            {view === 'map' && showingDetail && detailContent}
            {(view === 'list' || !selected) && (
              <>
                {resultsCard}
                {sourcesSection}
              </>
            )}
          </div>
        </section>

        <dialog
          ref={legendRef}
          aria-labelledby='legend-title'
          onClose={() => setLegendOpen(false)}
          onClick={e => {
            if (e.target === e.currentTarget) setLegendOpen(false);
          }}
          className='bg-kapwa-bg-surface text-kapwa-text-strong m-0 mt-auto max-h-[85vh] w-full max-w-none rounded-t-card p-0 shadow-elev-3 backdrop:bg-[#0b1b3f]/40'
        >
          <div className='space-y-2 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]'>
            <div className='flex items-center justify-between'>
              <h2 id='legend-title' className='type-title'>
                Map legend
              </h2>
              <button
                type='button'
                aria-label='Close legend'
                onClick={() => setLegendOpen(false)}
                className='-mr-2 flex h-11 w-11 items-center justify-center rounded-full'
              >
                <XIcon aria-hidden='true' className='h-5 w-5' />
              </button>
            </div>
            {legend}
          </div>
        </dialog>
        {tripTrayEl}
        {filtersSheetEl(
          (layer === 'all' || layer === 'event') && (
            <FestivalSeason
              month={pickedMonth ? Number(pickedMonth.slice(5, 7)) : 0}
              counts={seasonCounts}
              onChange={pickSeason}
            />
          )
        )}
        <div role='status' aria-live='polite' className='sr-only'>
          {toast?.text}
        </div>
        {toast && (
          <div
            key={toast.n}
            aria-hidden='true'
            style={{ bottom: ps.visible + BOTTOM_BAR_PX + 16 }}
            className='type-meta fixed left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0b1b3f] px-4 py-2.5 font-semibold text-white shadow-elev-3 motion-safe:animate-[toast-in_var(--dur-base)_var(--ease-out-expo)_both]'
          >
            <Share2Icon className='h-4 w-4' />
            {toast.text}
          </div>
        )}
      </div>
    );

  return (
    <div
      className={`${FOCUS_FX} ba-explore ba-container space-y-6 py-6 md:py-8 ${intro ? '' : 'animate-in fade-in duration-(--dur-slow) ease-out-expo motion-reduce:animate-none'} ${bs.active ? '' : 'pb-8'}`}
      style={bs.active ? { paddingBottom: bs.visible + 16 } : undefined}
    >
      <header
        style={intro ? rise(0) : undefined}
        className='[&_button:focus-visible]:!outline-white relative z-[20] rounded-card bg-gradient-to-br from-[#0B3FAE] via-[#1556D6] to-[#2F7BEA] p-4 text-white shadow-elev-2 sm:p-8'
      >
        {/* Decoration is clipped on its own so the search dropdown can overflow the hero. */}
        <div
          aria-hidden='true'
          className='absolute inset-0 overflow-hidden rounded-card'
        >
          <div
            className='absolute inset-0 opacity-25'
            style={{ backgroundImage: WAVES, backgroundSize: '160px 32px' }}
          />
          <div className='absolute -top-16 -right-10 h-56 w-56 rounded-full bg-[#FCD116]/25 blur-3xl' />
        </div>
        <div className='relative flex items-center justify-between gap-4 sm:items-end'>
          <div className='flex items-stretch gap-4'>
            <span
              aria-hidden='true'
              className='w-1.5 shrink-0 rounded-full bg-[#FCD116]'
            />
            <div>
              <p className='type-meta hidden font-bold tracking-[0.2em] text-white/70 uppercase sm:block'>
                BetterAklan Tourism
              </p>
              <h1 className='type-display text-white sm:mt-1'>Explore Aklan</h1>
              <p className='type-body mt-1 hidden max-w-xl text-white/85 sm:block'>
                Find places, festivals, and public visitor information across
                all {COUNTS.towns} municipalities.
              </p>
            </div>
          </div>
          <div className='flex shrink-0 items-center gap-2'>
            <button
              type='button'
              onClick={() =>
                navigator.clipboard
                  ?.writeText(window.location.href)
                  .then(() => showToast('Link copied'))
                  .catch(() =>
                    showToast(
                      "Couldn't copy. Copy the link from the address bar."
                    )
                  )
              }
              className='bg-kapwa-bg-surface text-kapwa-text-brand inline-flex min-h-11 items-center gap-2 rounded-control px-3 text-sm font-bold shadow-elev-2 sm:px-5'
            >
              <LinkIcon aria-hidden='true' className='h-4 w-4' />
              Copy link
            </button>
            <button
              type='button'
              onClick={() => shareLink(window.location.href, 'Link copied')}
              className='inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-control bg-white px-3 text-sm font-bold text-[#0B3FAE] shadow-elev-2 sm:px-5'
            >
              <Share2Icon aria-hidden='true' className='h-4 w-4' />
              <span className='sr-only sm:not-sr-only'>Share view</span>
            </button>
          </div>
        </div>
        <div className='relative mt-4 sm:mt-6'>
          <SearchBar
            value={q}
            onChange={v => update({ q: v, sel: '' })}
            records={ALL_RECORDS}
            towns={MUNICIPALITIES}
            onPickRecord={r => {
              stopTour();
              update({ sel: r.id, town: r.town ?? '', q: '' });
            }}
            onPickTown={slug => {
              stopTour();
              update({ town: slug, sel: '', q: '' });
            }}
            onNearMe={nearMe}
            locating={locating}
          />
        </div>
      </header>

      {/* Controls: filters sheet (with active count), clear all, and view. */}
      <div
        style={intro ? rise(1) : undefined}
        className='bg-kapwa-bg-surface border-kapwa-border-weak flex flex-wrap items-center gap-2 rounded-card border p-2 shadow-elev-1 sm:p-3'
      >
        <button
          type='button'
          onClick={() => setFiltersOpen(true)}
          aria-haspopup='dialog'
          aria-label={
            activeFilters
              ? `Filters, ${activeFilters} active`
              : 'Filters, none active'
          }
          className='field-control inline-flex items-center gap-2 font-bold'
        >
          <SlidersHorizontalIcon aria-hidden='true' className='h-4 w-4' />
          Filters
          {activeFilters > 0 && (
            <span
              aria-hidden='true'
              className='flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0b5cdb] px-1.5 text-xs text-white'
            >
              {activeFilters}
            </span>
          )}
        </button>
        {activeFilters > 0 && (
          <button
            type='button'
            onClick={clearAll}
            className='text-kapwa-text-brand min-h-11 px-2 text-sm font-bold'
          >
            Clear all
          </button>
        )}
        <button
          type='button'
          onClick={() => setTripOpen(true)}
          aria-haspopup='dialog'
          aria-label={`My trip, ${tripIds.length} stop${tripIds.length === 1 ? '' : 's'}`}
          className='field-control inline-flex items-center gap-2 font-bold'
        >
          <RouteIcon aria-hidden='true' className='h-4 w-4' />
          My trip
          {tripIds.length > 0 && (
            <span
              aria-hidden='true'
              className='flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0b5cdb] px-1.5 text-xs text-white'
            >
              {tripIds.length}
            </span>
          )}
        </button>
        <div ref={toggleRef} className='ml-auto'>
          <ViewToggle view={view} onChange={switchView} />
        </div>
      </div>
      {tripTrayEl}
      {filtersSheetEl()}

      {!empty && (filters.from || filters.to) && filtered.some(hasNoDate) && (
        <p className='text-kapwa-text-muted type-meta'>
          {filtered.filter(hasNoDate).length} kept because their description
          gives no date; the rest fall in the range.
        </p>
      )}

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]'>
        <div className='min-w-0 space-y-4'>
          {view === 'map' ? (
            <Card
              className='overflow-hidden p-0 [view-transition-name:explore-map]'
              hover={false}
            >
              <div className='relative isolate h-[55vh] min-h-[320px] w-full sm:h-[62vh] sm:min-h-[360px] lg:h-[70vh] [&_.maplibregl-ctrl-group_button]:!h-11 [&_.maplibregl-ctrl-group_button]:!w-11'>
                {mapEl}

                {/* Layer panel: show or hide each pin type and the shading; it
                    minimizes to a small pill so the map stays clear. */}
                <div className='absolute top-3 left-3 z-[500]'>
                  {layersMin ? (
                    <button
                      ref={layersPillRef}
                      type='button'
                      aria-expanded={false}
                      aria-controls='map-layers'
                      onClick={() => setLayersMinimized(false)}
                      className='inline-flex min-h-11 origin-top-left items-center gap-2 rounded-full border border-white/10 bg-[#0b1b3f]/90 px-4 text-sm font-semibold text-white shadow-elev-3 backdrop-blur-md motion-safe:animate-[panel-pop_var(--dur-fast)_var(--ease-out-expo)_both]'
                    >
                      <LayersIcon aria-hidden='true' className='h-4 w-4' />
                      Layers
                      <span className='text-xs text-white/70'>
                        {4 - hiddenLayers.length}/4
                      </span>
                    </button>
                  ) : (
                    <div
                      id='map-layers'
                      role='group'
                      aria-label='Map layers'
                      className='flex w-56 origin-top-left flex-col gap-1 rounded-panel border border-white/10 bg-[#0b1b3f]/90 p-2 text-white shadow-elev-3 backdrop-blur-md motion-safe:animate-[panel-pop_var(--dur-fast)_var(--ease-out-expo)_both]'
                    >
                      <div className='flex items-center justify-between pl-2'>
                        <span className='type-meta font-bold tracking-wider text-white/70 uppercase'>
                          Layers
                        </span>
                        <button
                          ref={layersMinRef}
                          type='button'
                          aria-expanded={true}
                          aria-controls='map-layers'
                          aria-label='Minimize layers'
                          onClick={() => setLayersMinimized(true)}
                          className='flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10'
                        >
                          <Minimize2Icon
                            aria-hidden='true'
                            className='h-4 w-4'
                          />
                        </button>
                      </div>
                      {(
                        Object.keys(LAYER_COLOR) as (keyof typeof LAYER_COLOR)[]
                      ).map(k => {
                        const on = !hiddenLayers.includes(k);
                        return (
                          <button
                            key={k}
                            type='button'
                            aria-pressed={on}
                            onClick={() => {
                              setHiddenLayers(h =>
                                on ? [...h, k] : h.filter(x => x !== k)
                              );
                              setSquash(s => ({ k, n: (s?.n ?? 0) + 1 }));
                            }}
                            className={`type-meta flex min-h-11 items-center gap-2.5 rounded-control px-3 font-semibold transition-colors duration-(--dur-fast) ${on ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/5'}`}
                          >
                            <span
                              key={squash?.k === k ? squash.n : 0}
                              className={`inline-flex ${squash?.k === k ? 'motion-safe:animate-[chip-squash_200ms_var(--ease-out-expo)]' : ''}`}
                            >
                              <LayerGlyph layer={k} hollow={!on} onDark />
                            </span>
                            {LAYER_LABEL[k]}
                          </button>
                        );
                      })}
                      <div className='my-1 border-t border-white/10' />
                      <button
                        type='button'
                        aria-pressed={shade}
                        onClick={() => setShade(v => !v)}
                        className={`type-meta flex min-h-11 items-center rounded-control px-3 font-semibold transition-colors duration-(--dur-fast) ${shade ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/5'}`}
                      >
                        Shade by records
                      </button>
                      <button
                        type='button'
                        aria-pressed={showNotices && noticeTowns.size > 0}
                        disabled={noticeTowns.size === 0}
                        onClick={() => setShowNotices(v => !v)}
                        className={`type-meta flex min-h-11 items-center rounded-control px-3 text-left font-semibold transition-colors duration-(--dur-fast) disabled:cursor-default ${showNotices && noticeTowns.size > 0 ? 'bg-white/15 text-white' : 'text-white/60 enabled:hover:bg-white/5'}`}
                      >
                        {noticeTowns.size > 0
                          ? `Notices · ${noticeTowns.size} town${noticeTowns.size === 1 ? '' : 's'}`
                          : 'Notices · none active'}
                      </button>
                    </div>
                  )}
                </div>

                {/* After a pan or zoom: limit the list to what is in view. */}
                {movedTo && !tour && (
                  <div className='absolute top-[72px] left-1/2 z-[500] -translate-x-1/2 sm:top-3'>
                    <button
                      type='button'
                      onClick={() => {
                        setArea(movedTo);
                        setMovedTo(null);
                      }}
                      className='bg-kapwa-bg-surface text-kapwa-text-brand inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold whitespace-nowrap shadow-elev-2 motion-safe:animate-[panel-pop_var(--dur-fast)_var(--ease-out-expo)_both]'
                    >
                      <SearchIcon aria-hidden='true' className='h-4 w-4' />
                      Search this area
                    </button>
                  </div>
                )}

                {tourControls}
                {stopTitle}
                {planTrip}

                <div
                  key={selected?.id ?? town}
                  className='animate-in fade-in slide-in-from-bottom-2 pointer-events-none absolute bottom-4 left-3 z-[500] max-w-[70%] surface-glass px-4 py-2.5 duration-(--dur-slow) ease-out-expo motion-reduce:animate-none'
                >
                  <p className='text-kapwa-text-muted type-meta font-semibold tracking-wider uppercase'>
                    {selected
                      ? LAYER_LABEL[selected.layer]
                      : townInfo
                        ? `Municipality · ${filtered.length} results`
                        : 'Province'}
                  </p>
                  <p className='text-kapwa-text-strong type-display'>
                    {selected?.name ?? townInfo?.name ?? 'Aklan'}
                  </p>
                </div>
              </div>
              {(layer === 'all' || layer === 'event') && (
                <FestivalSeason
                  month={pickedMonth ? Number(pickedMonth.slice(5, 7)) : 0}
                  counts={seasonCounts}
                  onChange={pickSeason}
                />
              )}
              {legend}
            </Card>
          ) : null}

          {/* Results: always rendered so keyboard users can reach them in both views. */}
          {mapFailedNote}
          {resultsCard}
        </div>

        {/* Detail / quick view */}
        <aside
          ref={detailRef}
          tabIndex={-1}
          aria-label='Details'
          style={bs.sheetStyle}
          onFocus={bs.onFocus}
          className={`outline-none lg:sticky lg:top-4 lg:self-start ${bs.active ? 'bg-kapwa-bg-surface fixed inset-x-0 bottom-0 z-40 flex flex-col rounded-t-card shadow-[0_-8px_24px_rgb(15_35_75/0.22)] transition-transform duration-(--dur-base) ease-out-expo motion-reduce:transition-none' : ''}`}
        >
          {bs.active && (
            <button
              type='button'
              {...bs.handleProps}
              className='flex h-11 w-full shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing'
            >
              <span
                aria-hidden='true'
                className='bg-kapwa-border-strong h-1.5 w-10 rounded-full'
              />
            </button>
          )}
          <div
            inert={bs.bodyInert}
            style={bs.bodyStyle}
            className={
              bs.active
                ? 'space-y-3 overflow-y-auto overscroll-contain px-3 pb-3'
                : 'space-y-4'
            }
          >
            {detailContent}
          </div>
        </aside>
      </div>

      {sourcesSection}
      {toggleOffscreen && (
        <div
          className='fixed left-1/2 z-[45] -translate-x-1/2 motion-safe:animate-[list-fade-in_var(--dur-fast)_linear_both]'
          style={{ bottom: (bs.active ? bs.visible : 0) + 16 }}
        >
          <ViewToggle view={view} onChange={switchView} floating />
        </div>
      )}
      {/* Always mounted so screen readers announce the message when it appears. */}
      <div role='status' aria-live='polite' className='sr-only'>
        {toast?.text}
      </div>
      {toast && (
        <div
          key={toast.n}
          aria-hidden='true'
          style={{ bottom: (bs.active ? bs.visible : 0) + 24 }}
          className='type-meta fixed left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0b1b3f] px-4 py-2.5 font-semibold text-white shadow-elev-3 motion-safe:animate-[toast-in_var(--dur-base)_var(--ease-out-expo)_both]'
        >
          <Share2Icon className='h-4 w-4' />
          {toast.text}
        </div>
      )}
    </div>
  );
}
