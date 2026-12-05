// "Use two fingers to move the map": shown once per browser on touch screens,
// where the map needs two fingers (cooperativeGestures). Storage can be
// blocked or cleared, so every access is guarded: with no storage the hint
// simply shows again next time, which is harmless.

export const GESTURE_HINT_KEY = 'betteraklan:map-gesture-hint';
/** The hint goes away on its own after this long. */
export const GESTURE_HINT_MS = 4000;

type Store = Pick<Storage, 'getItem' | 'setItem'>;
const local = (): Store | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

/** True once the hint has been shown in this browser. */
export function gestureHintSeen(store: Store | null = local()): boolean {
  try {
    return store?.getItem(GESTURE_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

/** Remembers that the hint was shown. */
export function markGestureHintSeen(store: Store | null = local()) {
  try {
    store?.setItem(GESTURE_HINT_KEY, '1');
  } catch {
    // Storage blocked: the hint may show again, which is harmless.
  }
}

/** Show the hint: a touch screen, the map in view, and not seen before. */
export const shouldShowGestureHint = (
  coarsePointer: boolean,
  mapShown: boolean,
  store: Store | null = local()
) => coarsePointer && mapShown && !gestureHintSeen(store);
