import { describe, expect, it } from 'vitest';

import {
  GESTURE_HINT_KEY,
  gestureHintSeen,
  markGestureHintSeen,
  shouldShowGestureHint,
} from './gestureHint';
import {
  CARD_CAP,
  CARD_CAP_PHONE,
  cardCapFor,
  cardSizeFor,
  PHONE_MAX_WIDTH,
} from './placeCards';
import { phoneSheetSnap, tapSnap } from './sheet';

const memory = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
};
const broken = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

describe('phone sheet snaps', () => {
  it('tapping the handle cycles peek, half, full', () => {
    expect(tapSnap('peek')).toBe('half');
    expect(tapSnap('half')).toBe('full');
    expect(tapSnap('full')).toBe('peek');
  });

  it('opens full for the list, half for a record, peek over the map', () => {
    expect(phoneSheetSnap('list', false)).toBe('full');
    expect(phoneSheetSnap('list', true)).toBe('full');
    expect(phoneSheetSnap('map', true)).toBe('half');
    expect(phoneSheetSnap('map', false)).toBe('peek');
  });
});

describe('place card cap and size by screen width', () => {
  it('phones get 4 cards, larger screens 12', () => {
    expect(cardCapFor(375)).toBe(CARD_CAP_PHONE);
    expect(cardCapFor(PHONE_MAX_WIDTH)).toBe(4);
    expect(cardCapFor(PHONE_MAX_WIDTH + 1)).toBe(CARD_CAP);
    expect(cardCapFor(1440)).toBe(12);
  });

  it('phone cards are a little smaller', () => {
    const phone = cardSizeFor(375);
    const desk = cardSizeFor(1440);
    expect(phone.w).toBeLessThan(desk.w);
    expect(phone.h).toBeLessThan(desk.h);
    expect(phone.photo).toBeLessThan(desk.photo);
    expect(cardSizeFor(768)).toEqual(desk);
  });
});

describe('gesture hint storage', () => {
  it('shows once, then remembers', () => {
    const s = memory();
    expect(gestureHintSeen(s)).toBe(false);
    expect(shouldShowGestureHint(true, true, s)).toBe(true);
    markGestureHintSeen(s);
    expect(s.getItem(GESTURE_HINT_KEY)).toBe('1');
    expect(shouldShowGestureHint(true, true, s)).toBe(false);
  });

  it('only on touch screens with the map in view', () => {
    const s = memory();
    expect(shouldShowGestureHint(false, true, s)).toBe(false);
    expect(shouldShowGestureHint(true, false, s)).toBe(false);
  });

  it('works when storage is blocked or missing', () => {
    expect(gestureHintSeen(broken)).toBe(false);
    expect(() => markGestureHintSeen(broken)).not.toThrow();
    expect(gestureHintSeen(null)).toBe(false);
    expect(shouldShowGestureHint(true, true, null)).toBe(true);
  });
});
