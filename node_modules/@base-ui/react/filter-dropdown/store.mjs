import { Store } from '@base-ui/utils/store';
import { NOOP } from '@base-ui/utils/empty';
export const selectors = {
  // A null `visibleItemIds` means no query, so fall back to whether anything registered.
  isEmpty: state => state.visibleItemIds === null ? state.registeredItemCount === 0 : state.visibleItemIds.size === 0,
  isItemVisible: (state, id) => state.visibleItemIds === null || state.visibleItemIds.has(id)
};
export function createFilterDropdownStore() {
  return new Store({
    visibleItemIds: null,
    registeredItemCount: 0
  });
}

/**
 * Stand-in for an item whose owning dropdown is absent, such as a filterable submenu's trigger
 * inside a plain parent menu. Nothing registers and every item stays visible.
 */
export const DETACHED_OWNER = {
  registerItem: () => NOOP,
  store: createFilterDropdownStore()
};