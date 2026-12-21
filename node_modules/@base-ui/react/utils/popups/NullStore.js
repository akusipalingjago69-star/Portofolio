"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.NullStore = void 0;
var _store = require("@base-ui/utils/store");
/**
 * An inert popup `ReactStore` whose state and context are frozen and whose mutators (including
 * `setOpen`) are no-ops.
 *
 * Used as a fallback store while detached from the component root; context values may still hold
 * mutable refs or maps.
 */
class NullStore extends _store.ReactStore {
  constructor(state, context, selectors) {
    super(Object.freeze(state), Object.freeze(context), selectors);
  }
  setOpen() {}

  // `update`/`set`/`notifyAll` funnel through `setState` in the base `Store`, so overriding
  // `setState` alone would neutralize them today. They are overridden explicitly so the store stays
  // inert even if a future base-class change stops routing a mutator through `setState`.
  setState(_newState) {}
  update(_changes) {}
  set(_key, _value) {}
  notifyAll() {}
}
exports.NullStore = NullStore;