"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.FloatingRootStore = void 0;
var _store = require("@base-ui/utils/store");
var _createEventEmitter = require("../createEventEmitter");
var _dispatchOpenChange = require("./dispatchOpenChange");
/**
 * The state of a `FloatingRootStore`, synced from the component that owns it.
 */

/**
 * The non-reactive context of a `FloatingRootStore`: what the interaction hooks share, plus the
 * owner's open change callback.
 */

const selectors = {
  open: state => state.open,
  transitionStatus: state => state.transitionStatus,
  anchorElement: state => state.anchorElement,
  anchor: state => state.anchorOverride ?? state.anchorElement,
  positionerElement: state => state.positionerElement,
  defaultPopupId: state => state.defaultPopupId,
  popupTree: state => state.popupTree,
  popupNodeId: state => state.popupNodeId,
  popupParentNodeId: state => state.popupParentNodeId
};
/**
 * An interaction store for components without a popup store: Navigation Menu and Toast. It holds
 * a copy of the open state, anchor and elements that its owner syncs in from a layout effect
 * whenever they change (see `useFloatingRootStore`), and reports open changes back through
 * `onOpenChange`.
 */
class FloatingRootStore extends _store.ReactStore {
  constructor(options) {
    const {
      onOpenChange,
      triggerElements,
      ...initialState
    } = options;
    super({
      popupTree: null,
      popupNodeId: undefined,
      popupParentNodeId: null,
      ...initialState,
      transitionStatus: undefined,
      anchorOverride: null
    }, {
      onOpenChange,
      events: (0, _createEventEmitter.createEventEmitter)(),
      triggerElements
    }, selectors);
  }

  /**
   * Emits the `openchange` event through the internal event emitter and calls the `onOpenChange` handler with the provided arguments.
   *
   * @param newOpen The new open state.
   * @param eventDetails Details about the event that triggered the open state change.
   */
  setOpen = (newOpen, eventDetails) => {
    (0, _dispatchOpenChange.dispatchOpenChange)(this.context, this.state.open, newOpen, eventDetails);
    this.context.onOpenChange?.(newOpen, eventDetails);
  };

  /**
   * Forgets the anchor and elements positioning reads while the popup isn't mounted, so
   * positioning doesn't run for a `keepMounted` popup that is closed.
   */
  clearPositioning() {
    this.update({
      positionerElement: null,
      anchorElement: null,
      anchorOverride: null
    });
  }
}
exports.FloatingRootStore = FloatingRootStore;