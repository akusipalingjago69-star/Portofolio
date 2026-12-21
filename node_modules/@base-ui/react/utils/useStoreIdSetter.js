"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useStoreIdSetter = useStoreIdSetter;
var _useStableCallback = require("@base-ui/utils/useStableCallback");
/**
 * Returns a stable setter for an optional id in a store, which also accepts an updater function.
 */
function useStoreIdSetter(store, key) {
  return (0, _useStableCallback.useStableCallback)(action => {
    const id = typeof action === 'function' ? action(store.state[key]) : action;
    store.set(key, id);
  });
}