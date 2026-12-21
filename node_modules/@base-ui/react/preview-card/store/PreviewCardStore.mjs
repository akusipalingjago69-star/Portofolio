'use client';

import { updateInlineRectCoords } from "../../utils/popups/inlineRect.mjs";
import { BasePopupStore, createInitialPopupStoreState, createPopupStoreContext, getHoverPopupInstantType, popupStoreSelectors } from "../../utils/popups/store.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { NullStore } from "../../utils/popups/NullStore.mjs";
import { CLOSE_DELAY } from "../utils/constants.mjs";
const selectors = {
  ...popupStoreSelectors,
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

export class PreviewCardStore extends BasePopupStore {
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
    if (nextOpen && eventDetails.reason === REASONS.triggerHover && eventDetails.trigger && 'clientX' in event && 'clientY' in event && inlineRectCoordsRef.current?.element !== eventDetails.trigger) {
      updateInlineRectCoords(inlineRectCoordsRef, eventDetails.trigger, event.clientX, event.clientY);
    }
    return getHoverPopupInstantType(nextOpen, eventDetails.reason);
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
export function createNullPreviewCardStore() {
  return new NullStore(createInitialState(undefined), createInitialContext(), selectors);
}
function createInitialState(initialState, defaultPopupId) {
  return {
    ...createInitialPopupStoreState(defaultPopupId),
    instantType: undefined,
    adaptiveOrigin: undefined,
    closeDelay: CLOSE_DELAY,
    ...initialState
  };
}
function createInitialContext() {
  return {
    ...createPopupStoreContext(),
    inlineRectCoordsRef: {
      current: undefined
    }
  };
}