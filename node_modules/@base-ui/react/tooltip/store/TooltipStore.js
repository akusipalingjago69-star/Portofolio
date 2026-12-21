"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.TooltipStore = void 0;
exports.createNullTooltipStore = createNullTooltipStore;
var _empty = require("@base-ui/utils/empty");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _NullStore = require("../../utils/popups/NullStore");
var _dispatchOpenChange = require("../../utils/popups/floating-root/dispatchOpenChange");
var _store = require("../../utils/popups/store");
const selectors = {
  ..._store.popupStoreSelectors,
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

class TooltipStore extends _store.BasePopupStore {
  constructor(initialState, defaultPopupId) {
    super(createInitialState(initialState, defaultPopupId), (0, _store.createPopupStoreContext)(), selectors);
  }
  prepareOpenChange(nextOpen, eventDetails) {
    return (0, _store.getHoverPopupInstantType)(nextOpen, eventDetails.reason);
  }

  /**
   * Closes the tooltip because another tooltip in its delay group opened. A tooltip that is already
   * closing records the reason instead, so `Tooltip.Root` skips the rest of its exit transition.
   */
  closeForSibling = () => {
    if (!this.select('open') && this.state.mounted) {
      this.set('openChangeReason', _reasons.REASONS.none);
    }
    this.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.none));
  };

  // Used by trigger clicks to clear a delayed hover open without reporting a public open-state change.
  cancelPendingOpen(event) {
    (0, _dispatchOpenChange.dispatchOpenChange)(this.context, this.select('open'), false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.triggerPress, event));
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
exports.TooltipStore = TooltipStore;
function createNullTooltipStore() {
  const store = new _NullStore.NullStore(createInitialState(undefined), (0, _store.createPopupStoreContext)(), selectors);
  return Object.assign(store, {
    cancelPendingOpen: _empty.NOOP,
    closeForSibling: _empty.NOOP
  });
}
function createInitialState(initialState, defaultPopupId) {
  const state = {
    ...(0, _store.createInitialPopupStoreState)(defaultPopupId),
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