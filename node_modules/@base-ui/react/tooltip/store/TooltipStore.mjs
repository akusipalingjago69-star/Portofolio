'use client';

import { NOOP } from '@base-ui/utils/empty';
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { NullStore } from "../../utils/popups/NullStore.mjs";
import { dispatchOpenChange } from "../../utils/popups/floating-root/dispatchOpenChange.mjs";
import { BasePopupStore, createInitialPopupStoreState, createPopupStoreContext, getHoverPopupInstantType, popupStoreSelectors } from "../../utils/popups/store.mjs";
const selectors = {
  ...popupStoreSelectors,
  disabled: state => state.disabled,
  instantType: state => state.instantType,
  isInstantPhase: state => state.isInstantPhase,
  trackCursorAxis: state => state.trackCursorAxis,
  disableHoverablePopup: state => state.disableHoverablePopup,
  lastOpenChangeReason: state => state.openChangeReason,
  closeOnClick: state => state.closeOnClick,
  // Active and inactive trigger props are the same object, so a constant for triggers that discard
  // them keeps those triggers from re-rendering when the props change.
  appliedTriggerProps: (state, apply) => apply ? state.activeTriggerProps : undefined,
  closeDelay: state => state.closeDelay,
  adaptiveOrigin: state => state.adaptiveOrigin
};

/**
 * The store view that detached handle-backed triggers read from. Both the real `TooltipStore` and
 * the inert fallback store satisfy it, so a trigger can read from whichever store the handle
 * currently exposes. Narrowed to the members a trigger actually uses — the trigger-data members plus
 * `setOpen`/`cancelPendingOpen` (called by the trigger) and `closeForSibling` (called by the delay
 * group) — so the exposed surface can't bypass the open-change pipeline; on the detached fallback
 * store every one of these mutations is a no-op.
 */

export class TooltipStore extends BasePopupStore {
  constructor(initialState, defaultPopupId) {
    super(createInitialState(initialState, defaultPopupId), createPopupStoreContext(), selectors);
  }
  prepareOpenChange(nextOpen, eventDetails) {
    return getHoverPopupInstantType(nextOpen, eventDetails.reason);
  }

  /**
   * Closes the tooltip because another tooltip in its delay group opened. A tooltip that is already
   * closing records the reason instead, so `Tooltip.Root` skips the rest of its exit transition.
   */
  closeForSibling = () => {
    if (!this.select('open') && this.state.mounted) {
      this.set('openChangeReason', REASONS.none);
    }
    this.setOpen(false, createChangeEventDetails(REASONS.none));
  };

  // Used by trigger clicks to clear a delayed hover open without reporting a public open-state change.
  cancelPendingOpen(event) {
    dispatchOpenChange(this.context, this.select('open'), false, createChangeEventDetails(REASONS.triggerPress, event));
  }
}

/**
 * Creates the inert fallback store used by detached handle-backed triggers while no `Tooltip.Root`
 * is attached. It preserves a tooltip-specific trigger registry in context so detached triggers can
 * register before migrating to the live root store. `NullStore` supplies the no-op `setOpen`
 * alongside inert reads/writes, and this factory attaches no-op `cancelPendingOpen` and
 * `closeForSibling` methods so a trigger can call them from hover/click handlers while detached
 * without any effect.
 */
export function createNullTooltipStore() {
  const store = new NullStore(createInitialState(undefined), createPopupStoreContext(), selectors);
  return Object.assign(store, {
    cancelPendingOpen: NOOP,
    closeForSibling: NOOP
  });
}
function createInitialState(initialState, defaultPopupId) {
  const state = {
    ...createInitialPopupStoreState(defaultPopupId),
    disabled: false,
    instantType: undefined,
    isInstantPhase: false,
    trackCursorAxis: 'none',
    disableHoverablePopup: false,
    openChangeReason: null,
    closeOnClick: true,
    closeDelay: 0,
    adaptiveOrigin: undefined,
    ...initialState
  };
  return state;
}