// The place card drawn above a pin on the Explore map when zoomed in.
// Built as plain DOM (like the selected-pin popup) because it lives inside a
// MapLibre marker: its events must stop at the marker so the map does not
// also treat a tap on the card as a tap on empty map, which would clear the
// selection. React's root listener would never see a stopped event.

import { displayName } from '@/lib/tourism/displayName';
import { LAYER_LABEL } from '@/lib/tourism/explore';
import {
  CARD_H,
  CARD_W,
  type CardPhoto,
  type CardSize,
} from '@/lib/tourism/placeCards';

import { LAYER_COLOR, LAYER_SHAPE, shapePoints } from './layerMeta';

type RecordLayer = keyof typeof LAYER_COLOR;

export interface PlaceCardData {
  id: string;
  name: string;
  layer: RecordLayer;
  townName?: string | null;
  photo?: CardPhoto | null;
}

const BUTTON =
  'bg-kapwa-bg-surface border-kapwa-border-weak flex w-full flex-col overflow-hidden rounded-panel border text-left shadow-elev-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kapwa-border-brand';
const SELECTED = ['ring-2', 'ring-kapwa-border-brand'];
const NS = 'http://www.w3.org/2000/svg';

/** Accessible name: name, town, layer (the layer is never colour only). */
export const placeCardLabel = (d: PlaceCardData) =>
  [displayName(d.name), d.townName, LAYER_LABEL[d.layer]]
    .filter(Boolean)
    .join(', ');

/** The layer colour with the layer's white shape on it. */
function tile(layer: RecordLayer): HTMLElement {
  const t = document.createElement('span');
  t.className = 'absolute inset-0 flex items-center justify-center';
  t.style.background = LAYER_COLOR[layer];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'h-7 w-7');
  const pts = shapePoints(LAYER_SHAPE[layer], 12, 8);
  const shape = document.createElementNS(NS, pts ? 'polygon' : 'circle');
  if (pts) shape.setAttribute('points', pts.map(p => p.join(',')).join(' '));
  else {
    shape.setAttribute('cx', '12');
    shape.setAttribute('cy', '12');
    shape.setAttribute('r', '8');
  }
  shape.setAttribute('fill', 'white');
  shape.setAttribute('fill-opacity', '0.85');
  svg.append(shape);
  t.append(svg);
  return t;
}

/**
 * Builds a card: photo (or the layer tile), name, town and a layer dot, with a
 * pointer toward the pin. `onSelect` runs exactly what tapping the pin does.
 */
export function buildPlaceCard(
  d: PlaceCardData,
  onSelect: (id: string) => void,
  size: CardSize = { w: CARD_W, h: CARD_H, photo: 72, photoClass: 'h-[72px]' }
): { el: HTMLDivElement; setSelected: (on: boolean) => void } {
  const el = document.createElement('div');
  el.className = 'relative pb-2';
  el.style.width = `${size.w}px`;
  el.style.touchAction = 'manipulation';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = BUTTON;
  btn.dataset.placeCard = d.id;
  btn.setAttribute('aria-label', placeCardLabel(d));
  btn.setAttribute('aria-pressed', 'false');

  const media = document.createElement('span');
  media.className = `relative block w-full overflow-hidden ${size.photoClass}`;
  if (d.photo) {
    const img = document.createElement('img');
    img.src = d.photo.src;
    img.alt = d.photo.alt;
    img.loading = 'lazy';
    // Some demo images load from other sites: send them no referrer.
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.width = 300;
    img.height = 168;
    img.className = 'h-full w-full object-cover';
    // A missing file falls back to the layer tile rather than a broken image.
    img.addEventListener('error', () => img.replaceWith(tile(d.layer)), {
      once: true,
    });
    const credit = document.createElement('span');
    credit.className =
      'type-meta absolute inset-x-0 bottom-0 truncate bg-black/55 px-1.5 text-white';
    credit.textContent = `Photo: ${d.photo.credit}`;
    media.append(img, credit);
    // The full credit, when the strip is cut short.
    btn.title = `Photo: ${d.photo.credit}`;
  } else media.append(tile(d.layer));

  const body = document.createElement('span');
  body.className = 'flex flex-col gap-0.5 px-2 py-1.5';
  const name = document.createElement('span');
  name.className =
    'type-meta text-kapwa-text-strong truncate leading-tight font-semibold';
  name.textContent = displayName(d.name);
  const meta = document.createElement('span');
  meta.className =
    'type-meta text-kapwa-text-support flex min-w-0 items-center gap-1.5';
  const dot = document.createElement('span');
  dot.setAttribute('aria-hidden', 'true');
  dot.className = 'h-2 w-2 shrink-0 rounded-full';
  dot.style.background = LAYER_COLOR[d.layer];
  const town = document.createElement('span');
  town.className = 'truncate';
  town.textContent = d.townName ?? LAYER_LABEL[d.layer];
  meta.append(dot, town);
  body.append(name, meta);
  btn.append(media, body);

  const pointer = document.createElement('span');
  pointer.setAttribute('aria-hidden', 'true');
  pointer.className =
    'bg-kapwa-bg-surface border-kapwa-border-weak absolute bottom-[3px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r border-b';
  el.append(btn, pointer);

  btn.addEventListener('click', () => onSelect(d.id));
  // Taps and clicks on the card stay on the card (see the note at the top).
  // Wheel and two-finger gestures elsewhere still reach the map.
  for (const type of [
    'mousedown',
    'mouseup',
    'click',
    'dblclick',
    'touchstart',
    'touchend',
    'pointerdown',
    'pointerup',
  ])
    el.addEventListener(type, e => e.stopPropagation());

  return {
    el,
    setSelected: on => {
      btn.setAttribute('aria-pressed', String(on));
      for (const c of SELECTED) btn.classList.toggle(c, on);
    },
  };
}
