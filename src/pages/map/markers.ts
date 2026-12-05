/**
 * Leaflet div icons for the Aklan map (Figma: "Map – Aklan map"). Icons are
 * Lucide outlines inlined as SVG so the markers need no image files.
 */
import L from 'leaflet';

const svg = (paths: string, size = 15) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

/** Lucide "sparkle" */
export const SPARKLE_PATH =
  '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>';
/** Lucide "plane" */
export const PLANE_PATH =
  '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>';
/** Lucide "bed" */
export const BED_PATH =
  '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>';

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ] as string
  );

const roundIcon = (cls: string, inner: string, size = 30) =>
  L.divIcon({
    className: 'ba-map-icon',
    html: `<span class="ba-pin ${cls}" style="width:${size}px;height:${size}px">${inner}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });

export const spotIcon = roundIcon('ba-pin--spot', svg(SPARKLE_PATH, 14));
export const airportIcon = roundIcon('ba-pin--airport', svg(PLANE_PATH, 14));

const stayIconCache = new Map<number, L.DivIcon>();
/** One place to stay: bed icon. Several at one spot: their count. */
export const stayIcon = (count: number) => {
  const cached = stayIconCache.get(count);
  if (cached) return cached;
  const icon =
    count === 1
      ? roundIcon('ba-pin--stay', svg(BED_PATH, 13), 26)
      : roundIcon(
          'ba-pin--stay ba-pin--count',
          `<span>${count}</span>`,
          count > 99 ? 38 : 32
        );
  stayIconCache.set(count, icon);
  return icon;
};

/** Grouped pins (leaflet.markercluster), Figma's "434" circle. */
export const clusterIcon = (count: number) => {
  const size = count >= 100 ? 46 : count >= 10 ? 40 : 34;
  return L.divIcon({
    className: 'ba-map-icon',
    html: `<span class="ba-pin ba-pin--cluster" style="width:${size}px;height:${size}px"><span>${count}</span></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

/** Selected place: red pin with its name beside it. */
export const selectedIcon = (label: string) =>
  L.divIcon({
    className: 'ba-map-icon',
    html: `<span class="ba-selected"><svg width="30" height="38" viewBox="0 0 30 38" aria-hidden="true"><path d="M15 1C7.3 1 1 7.1 1 14.7 1 25 15 37 15 37s14-12 14-22.3C29 7.1 22.7 1 15 1Z" fill="#fff" stroke="#b42318" stroke-width="2.5"/><circle cx="15" cy="14.5" r="5.2" fill="none" stroke="#b42318" stroke-width="2.5"/></svg><span class="ba-selected__label">${escapeHtml(label)}</span></span>`,
    iconSize: [30, 38],
    iconAnchor: [15, 37],
  });

/** Town name (and weather, when that layer is on) at the town centre. */
export const townLabelIcon = (name: string | null, weather?: string) =>
  L.divIcon({
    className: 'ba-map-icon',
    html: `<span class="ba-town-label">${
      name ? `<span class="ba-town-label__name">${escapeHtml(name)}</span>` : ''
    }${
      weather
        ? `<span class="ba-town-label__wx">${escapeHtml(weather)}</span>`
        : ''
    }</span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });

export const youAreHereIcon = L.divIcon({
  className: 'ba-map-icon',
  html: '<span class="ba-you"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

/** Distinguish civic buildings from health facilities even without colour. */
export const hallIcon = roundIcon(
  'ba-pin--hall',
  svg('<path d="M3 9h18L12 3 3 9ZM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20"/>')
);
export const healthIcon = roundIcon(
  'ba-pin--health',
  svg('<path d="M3 12h5l3-8 3 16 3-8h4"/>')
);
