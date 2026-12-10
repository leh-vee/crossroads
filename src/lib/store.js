import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';

export const poemIndex = writable(null);
export const piTail = writable(null);
export const extraTailEnd = writable(null);
export const poemTailIndexMap = writable([]);

export const lineState = writable('germinating'); // germinating, mooning, typing, breaking
export const isGerminating = derived(lineState, ($lineState) => $lineState === 'germinating');
export const isMooning = derived(lineState, ($lineState) => $lineState === 'mooning');
export const isTyping = derived(lineState, ($lineState) => $lineState === 'typing');
export const isBreaking = derived(lineState, ($lineState) => $lineState === 'breaking');

export const percentRead = writable(0);
export const isFin = derived(percentRead, ($percentRead) => {
    return $percentRead === 1;
  }
);

export const isModalOpen = writable(false);

export const poemMetadata = writable({});
export const currentPoemId = writable(undefined);

export const isPoemSelected = derived(currentPoemId, ($currentPoemId) => {
  return $currentPoemId !== undefined;
});

export const poemLines = writable([]);
export const poemsRead = localStorageWritable('poemsRead', []);

export const lastPoemReadId = derived(poemsRead, ($poemsRead) => {
  let id = undefined;
  if ($poemsRead.length > 0) id = $poemsRead[0].id;
  return id;
});

export const readPoemIds = derived(poemsRead, ($poemsRead) => {
  return [...new Set($poemsRead.map(p => p.id))];
});

export const isCurrentPoemRead = derived(
  [currentPoemId, readPoemIds], ([$currentPoemId, $readPoemIds]) => {
    if ($currentPoemId === undefined) return false;
    return $readPoemIds.includes($currentPoemId);
  }
);

export const selectionWindow = (() => {
  const defaultValue = { n: 0, dateTime: null }
  const base = localStorageWritable('selectionWindow', defaultValue);

  function isExpired(dateTime) {
    if (!dateTime) return false;
    const threeHoursInMilliSecs = 3 * 60 * 60 * 1000;
    const timestamp = new Date(dateTime).getTime();
    return Date.now() - timestamp >= threeHoursInMilliSecs;
  }

  if (browser) {
    const unsubscribeHyrated = base.hydratedStore.subscribe(hydrated => {
      if (!hydrated) return;
      base.update(val => isExpired(val.dateTime) ? defaultValue : val);
    });
    unsubscribeHyrated();
  }

  return {
    subscribe: base.subscribe,
    hydrated: base.hydratedStore,
    increment: () => base.update((val) => {
      const n = val.n + 1;
      const dateTime = (n === 1) ? new Date : val.dateTime;
      return { n, dateTime }
    }),
    reset: () => base.set(defaultValue)
  };
})();

export const isEmForMatrix = derived(selectionWindow,
  ($selectionWindow) => $selectionWindow.n % 2 === 1
);

export const isSelectionLimitReached = derived(selectionWindow,
  ($selectionWindow) => $selectionWindow.n >= 3
);

export function localStorageWritable(key, initialValue) {
  const hydratedStore = writable(false);
  const store = writable(initialValue, (set) => {
    if (!browser) return; // the following logic only runs in the browser

    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) set(JSON.parse(raw));
    } catch {
      // keep initialValue if parse fails
      console.warn('unable to parse localStorage value at key:', key);
    } finally {
      console.log('hydrating', key, 'Svelte store from localStorage');
      hydratedStore.set(true);
    }
  });

  if (browser) {
    store.subscribe((value) => {
      localStorage.setItem(key, JSON.stringify(value));
    });
  }

  return {
    subscribe: store.subscribe,
    set: store.set,
    update: store.update,
    hydratedStore: { subscribe: hydratedStore.subscribe }
  }
}