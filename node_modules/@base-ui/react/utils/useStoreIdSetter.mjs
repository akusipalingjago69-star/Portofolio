'use client';

import { useStableCallback } from '@base-ui/utils/useStableCallback';
/**
 * Returns a stable setter for an optional id in a store, which also accepts an updater function.
 */
export function useStoreIdSetter(store, key) {
  return useStableCallback(action => {
    const id = typeof action === 'function' ? action(store.state[key]) : action;
    store.set(key, id);
  });
}