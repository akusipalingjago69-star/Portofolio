"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.DETACHED_OWNER = void 0;
exports.createFilterDropdownStore = createFilterDropdownStore;
exports.selectors = void 0;
var _store = require("@base-ui/utils/store");
var _empty = require("@base-ui/utils/empty");
const selectors = exports.selectors = {
  // A null `visibleItemIds` means no query, so fall back to whether anything registered.
  isEmpty: state => state.visibleItemIds === null ? state.registeredItemCount === 0 : state.visibleItemIds.size === 0,
  isItemVisible: (state, id) => state.visibleItemIds === null || state.visibleItemIds.has(id)
};
function createFilterDropdownStore() {
  return new _store.Store({
    visibleItemIds: null,
    registeredItemCount: 0
  });
}

/**
 * Stand-in for an item whose owning dropdown is absent, such as a filterable submenu's trigger
 * inside a plain parent menu. Nothing registers and every item stays visible.
 */
const DETACHED_OWNER = exports.DETACHED_OWNER = {
  registerItem: () => _empty.NOOP,
  store: createFilterDropdownStore()
};