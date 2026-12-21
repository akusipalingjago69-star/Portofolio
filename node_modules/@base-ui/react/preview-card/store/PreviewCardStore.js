"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PreviewCardStore = void 0;
exports.createNullPreviewCardStore = createNullPreviewCardStore;
var _inlineRect = require("../../utils/popups/inlineRect");
var _store = require("../../utils/popups/store");
var _reasons = require("../../internals/reasons");
var _NullStore = require("../../utils/popups/NullStore");
var _constants = require("../utils/constants");
const selectors = {
  ..._store.popupStoreSelectors,
  instantType: state => state.instantType,
  adaptiveOrigin: state => state.adaptiveOrigin,
  closeDelay: state => state.closeDelay
};

/**
 * The store view that detached handle-backed triggers read from. Both the real `PreviewCardStore`
 * and the inert fallback store satisfy it, so a trigger can read from whichever store the handle
 * currently exposes. Narrowed to the trigger-data members a trigger uses, plus `setOpen`, which
 * the inert fallback provides as a no-op.
 */

class PreviewCardStore extends _store.BasePopupStore {
  constructor(initialState, defaultPopupId) {
    super(createInitialState(initialState, defaultPopupId), createInitialContext(), selectors);
  }
  prepareOpenChange(nextOpen, eventDetails) {
    const {
      inlineRectCoordsRef
    } = this.context;

    // Capture the hovered inline-rect coordinates so the card anchors to the
    // exact point on the link that was hovered.
    const event = eventDetails.event;
    if (nextOpen && eventDetails.reason === _reasons.REASONS.triggerHover && eventDetails.trigger && 'clientX' in event && 'clientY' in event && inlineRectCoordsRef.current?.element !== eventDetails.trigger) {
      (0, _inlineRect.updateInlineRectCoords)(inlineRectCoordsRef, eventDetails.trigger, event.clientX, event.clientY);
    }
    return (0, _store.getHoverPopupInstantType)(nextOpen, eventDetails.reason);
  }
  prepareUnmount() {
    this.context.inlineRectCoordsRef.current = undefined;
    return {};
  }
}

/**
 * Creates the inert fallback store used by detached handle-backed triggers while no
 * `PreviewCard.Root` is attached. It preserves a preview-card-specific trigger registry in context
 * so detached triggers can register before migrating to the live root store.
 */
exports.PreviewCardStore = PreviewCardStore;
function createNullPreviewCardStore() {
  return new _NullStore.NullStore(createInitialState(undefined), createInitialContext(), selectors);
}
function createInitialState(initialState, defaultPopupId) {
  return {
    ...(0, _store.createInitialPopupStoreState)(defaultPopupId),
    instantType: undefined,
    adaptiveOrigin: undefined,
    closeDelay: _constants.CLOSE_DELAY,
    ...initialState
  };
}
function createInitialContext() {
  return {
    ...(0, _store.createPopupStoreContext)(),
    inlineRectCoordsRef: {
      current: undefined
    }
  };
}