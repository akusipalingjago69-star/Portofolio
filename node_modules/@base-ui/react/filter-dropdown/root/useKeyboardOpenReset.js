"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useKeyboardOpenReset = useKeyboardOpenReset;
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useTimeout = require("@base-ui/utils/useTimeout");
/**
 * A keyboard open is recorded with the open request, so a controlled close that bypasses it, or a
 * controlled `open` that ignores it, must not leave the next programmatic open looking like one.
 * An ignored request is cleared a task later, once a controlled `open` prop could have caught up
 * with it.
 */
function useKeyboardOpenReset(store, open, keyboardOpen) {
  const timeout = (0, _useTimeout.useTimeout)();
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!open) {
      store.set('keyboardOpen', false);
    }
  }, [open, store]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (open || !keyboardOpen) {
      return;
    }
    timeout.start(0, () => {
      if (!store.select('open')) {
        store.set('keyboardOpen', false);
      }
    });
  }, [open, keyboardOpen, store, timeout]);
}