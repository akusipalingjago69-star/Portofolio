"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PopoverStore = void 0;
exports.createNullPopoverStore = createNullPopoverStore;
var React = _interopRequireWildcard(require("react"));
var _useTimeout = require("@base-ui/utils/useTimeout");
var _reasons = require("../../internals/reasons");
var _NullStore = require("../../utils/popups/NullStore");
var _store = require("../../utils/popups/store");
var _constants = require("../../internals/constants");
const selectors = {
  ..._store.popupStoreSelectors,
  disabled: state => state.disabled,
  // `trigger-change` describes a popup moving between triggers, which only has
  // meaning while it is open. Dropping it once closed keeps a late or stale
  // restoration from marking a closing popup instant and skipping its exit
  // transition, including on close paths that never reach `setOpen` — a
  // controlled consumer committing `open={false}` goes straight through the prop.
  instantType: state => state.instantType === 'trigger-change' && !_store.popupStoreSelectors.open(state) ? undefined : state.instantType,
  openMethod: state => state.openMethod,
  openChangeReason: state => state.openChangeReason,
  isPressOpenedByTrigger: (state, triggerId) => state.openChangeReason === _reasons.REASONS.triggerPress && _store.popupStoreSelectors.isOpenedByTrigger(state, triggerId),
  // The trigger selectors below resolve to a constant for triggers that don't use them, so state
  // changes don't re-render every inactive trigger.
  isTouchPressOpen: (state, openOnHover) => openOnHover && state.openMethod === 'touch' && state.openChangeReason === _reasons.REASONS.triggerPress,
  // A hover-opened popover disables its focus manager, so there's nothing for the guards to
  // forward focus to; native tab order applies instead.
  hasTriggerFocusGuards: (state, triggerId) => _store.popupStoreSelectors.isOpenedByTrigger(state, triggerId) && !state.focusManagerModal && state.openChangeReason !== _reasons.REASONS.triggerHover,
  modal: state => state.modal,
  titleElementId: state => state.titleElementId,
  descriptionElementId: state => state.descriptionElementId,
  openOnHover: state => state.openOnHover,
  closeDelay: state => state.closeDelay,
  adaptiveOrigin: state => state.adaptiveOrigin
};

/**
 * The store view that detached handle-backed triggers read from. Both the real `PopoverStore` and
 * the inert fallback store satisfy it, so a trigger can read from whichever store the handle
 * currently exposes. Narrowed to the members a trigger actually uses — the trigger-data members plus
 * `setOpen` (called by the focus guards) — so the exposed surface can't bypass the open-change
 * pipeline; on the detached fallback store every one of these mutations is a no-op.
 */

class PopoverStore extends _store.BasePopupStore {
  constructor(initialState, defaultPopupId) {
    super(createInitialState(initialState, defaultPopupId), createInitialContext(), selectors);
  }
  prepareOpenChange(nextOpen, eventDetails) {
    const reason = eventDetails.reason;
    if (reason === _reasons.REASONS.triggerHover) {
      // Only allow "patient" clicks to close the popover if it's open.
      // If they clicked within 500ms of the popover opening, keep it open.
      this.context.stickIfOpen = true;
      this.context.stickIfOpenTimeout.start(_constants.PATIENT_CLICK_THRESHOLD, () => {
        this.context.stickIfOpen = false;
      });
    }
    const instantType = reason === _reasons.REASONS.focusOut ? 'focus' : (0, _store.getPressPopupInstantType)(nextOpen, reason, eventDetails.event);
    return {
      instantType
    };
  }
  prepareOpenPropChange() {
    return {
      instantType: undefined
    };
  }
  prepareUnmount() {
    this.context.stickIfOpen = true;
    return {
      openChangeReason: null
    };
  }
}

/**
 * Creates the inert fallback store used by detached handle-backed triggers while no
 * `Popover.Root` is attached. It preserves a popover-specific trigger registry in context so
 * detached triggers can register before migrating to the live root store. `NullStore` supplies
 * the no-op `setOpen` alongside inert reads/writes, so a trigger can hand the store to focus-guard
 * helpers that expect `setOpen` without it ever taking effect while detached.
 */
exports.PopoverStore = PopoverStore;
function createNullPopoverStore() {
  return new _NullStore.NullStore(createInitialState(undefined), createInitialContext(), selectors);
}
function createInitialState(initialState, defaultPopupId) {
  const state = {
    ...(0, _store.createInitialPopupStoreState)(defaultPopupId),
    disabled: false,
    modal: false,
    focusManagerModal: false,
    instantType: undefined,
    openMethod: null,
    openChangeReason: null,
    titleElementId: undefined,
    descriptionElementId: undefined,
    openOnHover: false,
    closeDelay: 0,
    adaptiveOrigin: undefined,
    ...initialState
  };
  if (state.open && initialState?.mounted === undefined) {
    state.mounted = true;
  }
  return state;
}
function createInitialContext() {
  return {
    ...(0, _store.createPopupStoreContext)(),
    triggerFocusTargetRef: /*#__PURE__*/React.createRef(),
    beforeTriggerFocusGuardRef: /*#__PURE__*/React.createRef(),
    beforeContentFocusGuardRef: /*#__PURE__*/React.createRef(),
    stickIfOpenTimeout: new _useTimeout.Timeout(),
    stickIfOpen: true
  };
}