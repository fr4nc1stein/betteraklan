import { describe, expect, it, vi } from 'vitest';

import { cardPhotoFor } from '@/lib/tourism/placeCards';

import { LAYER_COLOR } from './layerMeta';
import { buildPlaceCard } from './placeCardElement';

const withPhoto = {
  id: 'place-batan-6',
  name: 'Batan Sea Port',
  layer: 'place' as const,
  townName: 'Batan',
  photo: cardPhotoFor('AKL-036'),
};
const plain = {
  id: 'product-banga-0',
  name: 'CALAMANSI',
  layer: 'product' as const,
  townName: 'Banga',
  photo: null,
};

describe('place card element', () => {
  it('is a button named "name, town, layer"', () => {
    const { el } = buildPlaceCard(withPhoto, () => {});
    const btn = el.querySelector('button')!;
    expect(btn.type).toBe('button');
    expect(btn.getAttribute('aria-label')).toBe(
      'Batan Sea Port, Batan, Places'
    );
    expect(btn.className).toContain('focus-visible:outline-2');
  });

  it('shows the licensed 600 px photo, lazy, with its credit', () => {
    const { el } = buildPlaceCard(withPhoto, () => {});
    const img = el.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('/tourism/AKL-036-600.webp');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(el.textContent).toContain(`Photo: ${withPhoto.photo!.credit}`);
    expect(el.querySelector('button')!.title).toBe(
      `Photo: ${withPhoto.photo!.credit}`
    );
  });

  it('without a photo shows the layer-colour tile, no image', () => {
    const { el } = buildPlaceCard(plain, () => {});
    expect(el.querySelector('img')).toBeNull();
    const tile = el.querySelector<HTMLElement>('span[style]')!;
    expect(tile.style.background).toBeTruthy();
    expect(LAYER_COLOR.product).toBe('#6d28d9');
    expect(el.textContent).toContain('Calamansi');
    expect(el.textContent).toContain('Banga');
  });

  it('selecting calls back with the id and stops at the card', () => {
    const onSelect = vi.fn();
    const { el } = buildPlaceCard(plain, onSelect);
    const outside = vi.fn();
    const host = document.createElement('div');
    host.addEventListener('click', outside);
    host.append(el);
    el.querySelector('button')!.click();
    expect(onSelect).toHaveBeenCalledWith('product-banga-0');
    expect(outside).not.toHaveBeenCalled();
  });

  it('marks the selected card', () => {
    const { el, setSelected } = buildPlaceCard(plain, () => {});
    const btn = el.querySelector('button')!;
    setSelected(true);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.classList.contains('ring-2')).toBe(true);
    setSelected(false);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.classList.contains('ring-2')).toBe(false);
  });
});
