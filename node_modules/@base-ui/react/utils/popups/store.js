"use strict";

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.BasePopupStore = void 0;
exports.createInitialPopupStoreState = createInitialPopupStoreState;
exports.createPopupOpenState = createPopupOpenState;
exports.createPopupStoreContext = createPopupStoreContext;
exports.getHoverPopupInstantType = getHoverPopupInstantType;
exports.getPressPopupInstantType = getPressPopupInstantType;
exports.isKeyboardClick = isKeyboardClick;
exports.popupStoreSelectors = void 0;
var React = _interopRequireWildcard(require("react"));
var ReactDOM = _interopRequireWildcard(require("react-dom"));
var _store = require("@base-ui/utils/store");
var _empty = require("@base-ui/utils/empty");
var _createEventEmitter = require("./createEventEmitter");
var _dispatchOpenChange = require("./floating-root/dispatchOpenChange");
var _popupTriggerMap = require("./popupTriggerMap");
var _reasons = require("../../internals/reasons");
/**
 * State common to all popup stores.
 */

function createInitialPopupStoreState(defaultPopupId) {
  return {
    open: false,
    openProp: undefined,
    mounted: false,
    transitionStatus: undefined,
    defaultPopupId,
    triggerCount: 0,
    popupTree: null,
    popupNodeId: undefined,
    popupParentNodeId: null,
    preventUnmountingOnClose: false,
    payload: undefined,
    activeTriggerId: null,
    activeTriggerElement: null,
    anchorElement: null,
    openedWithoutTrigger: false,
    openChangeReason: null,
    triggerIdProp: undefined,
    popupElement: null,
    positionerElement: null,
    anchorOverride: null,
    activeTriggerProps: _empty.EMPTY_OBJECT,
    inactiveTriggerProps: _empty.EMPTY_OBJECT,
    popupProps: _empty.EMPTY_OBJECT
  };
}
/**
 * Creates the context every popup store starts with, including what the interaction hooks share.
 */
function createPopupStoreContext() {
  return {
    popupRef: /*#__PURE__*/React.createRef(),
    triggerElements: new _popupTriggerMap.PopupTriggerMap(),
    onOpenChange: undefined,
    onOpenChangeComplete: undefined,
    events: (0, _createEventEmitter.createEventEmitter)()
  };
}
const activeTriggerIdSelector = state => state.triggerIdProp ?? state.activeTriggerId;
const openSelector = state => state.openProp ?? state.open;
const activeTriggerElementSelector = state => state.mounted ? state.activeTriggerElement : null;
const popupIdSelector = state => {
  const popupId = state.popupElement?.id ?? state.defaultPopupId;
  return popupId || undefined;
};
function triggerOwnsOpenPopup(state, triggerId) {
  return triggerId !== undefined && openSelector(state) && activeTriggerIdSelector(state) === triggerId;
}
function triggerOwnsOpenPopupOrIsOnlyTrigger(state, triggerId) {
  if (triggerOwnsOpenPopup(state, triggerId)) {
    return true;
  }
  return triggerId !== undefined && openSelector(state) && activeTriggerIdSelector(state) == null && !state.openedWithoutTrigger && state.triggerCount === 1;
}
const popupStoreSelectors = exports.popupStoreSelectors = {
  open: openSelector,
  mounted: state => state.mounted,
  // `open` is written synchronously on an open change; `mounted`/`transitionStatus` sync in a
  // layout effect. Match useTransitionStatus so a retained popup does not miss its starting phase.
  transitionStatus: state => openSelector(state) && !state.mounted ? 'starting' : state.transitionStatus,
  triggerCount: state => state.triggerCount,
  popupTree: state => state.popupTree,
  popupNodeId: state => state.popupNodeId,
  popupParentNodeId: state => state.popupParentNodeId,
  preventUnmountingOnClose: state => state.preventUnmountingOnClose,
  payload: state => state.payload,
  activeTriggerId: activeTriggerIdSelector,
  activeTriggerElement: activeTriggerElementSelector,
  popupId: popupIdSelector,
  /**
   * Whether the trigger with the given ID was used to open the popup.
   */
  isTriggerActive: (state, triggerId) => triggerId !== undefined && activeTriggerIdSelector(state) === triggerId,
  /**
   * Whether the popup is open and was activated by a trigger with the given ID.
   */
  isOpenedByTrigger: triggerOwnsOpenPopup,
  /**
   * Whether the popup is mounted and was activated by a trigger with the given ID.
   */
  isMountedByTrigger: (state, triggerId) => triggerId !== undefined && activeTriggerIdSelector(state) === triggerId && state.mounted,
  triggerProps: (state, isActive) => isActive ? state.activeTriggerProps : state.inactiveTriggerProps,
  /**
   * Popup id for the trigger that currently owns the open popup.
   */
  triggerPopupId: (state, triggerId) => triggerOwnsOpenPopupOrIsOnlyTrigger(state, triggerId) ? popupIdSelector(state) : undefined,
  popupProps: state => state.popupProps,
  popupElement: state => state.popupElement,
  // A `keepMounted` positioner is reported while the popup is closed, but not while an opening
  // popup is still hidden: the interaction hooks would otherwise try to focus or measure it before
  // it shows.
  positionerElement: state => openSelector(state) && !state.mounted ? null : state.positionerElement,
  // Reads of the interaction hooks' store (`PopupInteractionStore`).
  defaultPopupId: state => state.defaultPopupId,
  anchorElement: state => state.anchorElement,
  anchor: state => state.anchorOverride ?? activeTriggerElementSelector(state)
};

/**
 * Applies what follows from a change of the trigger the popup is anchored to: the trigger is
 * remembered as the anchor element, and an anchor override that followed the old trigger follows
 * the new one.
 */
function syncAnchorState(previous, next) {
  const previousAnchor = activeTriggerElementSelector(previous);
  const nextAnchor = activeTriggerElementSelector(next);
  if (previousAnchor === nextAnchor) {
    return next;
  }
  const followsAnchor = next.anchorOverride === previous.anchorOverride && previous.anchorOverride === previousAnchor;
  return {
    ...next,
    anchorElement: nextAnchor ?? next.anchorElement,
    anchorOverride: followsAnchor ? nextAnchor : next.anchorOverride
  };
}
function createPopupOpenState(state, open, trigger, preventUnmountOnClose) {
  // A request to stay mounted lasts until the popup opens again, so a later close can't drop it.
  const preventUnmountingOnClose = !open && (state.preventUnmountingOnClose || preventUnmountOnClose);
  const triggerId = trigger?.id ?? null;
  // A controlled `triggerId` can move the popup to another trigger without updating the stored id,
  // so the kept id is the one the popup currently resolves.
  let activeTriggerId = activeTriggerIdSelector(state);
  let activeTriggerElement = state.activeTriggerElement;

  // A close keeps the active trigger when it names no trigger or names the active one, so exit
  // animations play and focus returns to it. The active id can differ from the element's own `id`
  // once the Root matches the element to its registered trigger id.
  if (open || triggerId && trigger !== state.activeTriggerElement) {
    activeTriggerId = triggerId;
    activeTriggerElement = trigger ?? null;
  }
  return {
    open,
    preventUnmountingOnClose,
    activeTriggerId,
    activeTriggerElement,
    // An open request without a trigger (a handle's `open(null)` or `openWithPayload()`) must not
    // be reassociated with a lone registered trigger later on. Controlled and default opens never
    // pass through here, so they keep claiming a lone trigger. A close request keeps the flag: a
    // controlled root may decline it and stay open, so the Root clears the flag only once the
    // popup is effectively closed.
    openedWithoutTrigger: open ? trigger == null : state.openedWithoutTrigger
  };
}

/**
 * The change event details a popup passes to `onOpenChange`.
 */

/**
 * State a popup store commits along with an accepted open change, on top of the open state that
 * every popup commits.
 */

/**
 * State a popup store resets once its popup unmounts, on top of the fields every popup resets.
 */

/**
 * The store of a popup Root. It holds the state every popup shares and runs every open change in
 * the same order:
 *
 * 1. A close request while the popup is closed is dropped, and `isOpenChangeIgnored` can drop any
 *    other change, before `onOpenChange` hears about it. A dropped close still cancels a pending
 *    hover open.
 * 2. `getCloseTrigger` can name the trigger a close request without one reports.
 * 3. `preventUnmountOnClose()` is added to the event details.
 * 4. `onOpenChange` is called and can cancel the change.
 * 5. A cancelled change goes no further.
 * 6. The interactions are notified.
 * 7. `prepareOpenChange` runs the store's own side effects and returns its extra state.
 * 8. One update commits the change, synchronously when `isCommittedSynchronously` says so. By
 *    default only hover changes are, and a store can turn that off, as Menu does.
 *
 * `onOpenChange` only hears about changes that can happen. A change the store would not commit
 * belongs in step 1, so it is dropped before it is reported. A controlled popup's last request
 * counts as its state until the `open` prop changes, so a close after an open the parent declined
 * without `cancel()` is still reported. A store can drop more in step 1 through
 * `isOpenChangeIgnored`, as Menu and Combobox do.
 *
 * Once the popup has finished closing and unmounts, `resetOnUnmount` clears what the open session
 * left behind, along with the store's own fields from `prepareUnmount`.
 *
 * Each popup store overrides only the steps where it differs.
 */
class BasePopupStore extends _store.ReactStore {
  // Replaced on every open, so a close can tell whether the popup has opened again since.
  openSession = {};

  // The `open` prop the store last applied, starting with the one it was created with.
  appliedOpenProp = this.state.openProp;
  setState(newState) {
    // A request or an `open` prop that opens the popup starts a new open session. An open request
    // a controlled `open` prop hasn't applied doesn't, so a close waiting on the parent keeps its
    // request.
    if (!openSelector(this.state) && openSelector(newState)) {
      this.openSession = {};
    }
    super.setState(this.anchorsToActiveTrigger() ? syncAnchorState(this.state, newState) : newState);
  }

  /**
   * Whether the popup anchors to the trigger that opened it. A store that keeps its anchor in
   * `anchorElement` itself turns this off.
   */
  anchorsToActiveTrigger() {
    return true;
  }

  /**
   * Clears the anchor element and the anchor override. The trigger and positioner elements come
   * from the popup's own state, so they stay.
   */
  clearPositioning() {
    this.update({
      anchorElement: null,
      anchorOverride: null
    });
  }
  setOpen = (nextOpen, eventDetails) => {
    const details = eventDetails;

    // A controlled popup can hold a request the `open` prop hasn't caught up with yet, so a close
    // is dropped only when both are closed. A hover open may still be pending, so the hover
    // interaction hears about the dropped close to cancel it.
    if (!nextOpen && !this.state.open && !this.state.openProp) {
      this.context.events.emit('droppedClose', undefined);
      return;
    }
    if (this.isOpenChangeIgnored(nextOpen, details)) {
      return;
    }
    if (!nextOpen && details.trigger == null) {
      const closeTrigger = this.getCloseTrigger();
      // A trigger that has left the document, such as one whose unmount closes the popup, isn't
      // reported.
      details.trigger = closeTrigger?.isConnected ? closeTrigger : undefined;
    }
    let preventUnmountOnClose = false;
    // The open session this close committed in. Unset until the close commits, and never set for
    // an open or a canceled close.
    let closeSession;
    details.preventUnmountOnClose = () => {
      preventUnmountOnClose = true;
      // A call made once the close is committed, such as after an `await` in `onOpenChange`, still
      // applies until the popup opens again, even if more closes commit in the meantime. A
      // controlled `open` prop may not have caught up with the close yet.
      if (closeSession === this.openSession) {
        this.set('preventUnmountingOnClose', true);
      }
    };
    this.context.onOpenChange?.(nextOpen, details);
    if (details.isCanceled) {
      return;
    }
    (0, _dispatchOpenChange.dispatchOpenChange)(this.context, popupStoreSelectors.open(this.state), nextOpen, details, details.trigger != null && details.trigger !== this.state.activeTriggerElement);
    const extraState = this.prepareOpenChange(nextOpen, details);
    const commit = () => {
      this.update({
        ...extraState,
        ...createPopupOpenState(this.state, nextOpen, details.trigger, preventUnmountOnClose),
        openChangeReason: details.reason
      });
    };
    if (!nextOpen) {
      closeSession = this.openSession;
    }
    if (this.isCommittedSynchronously(details)) {
      ReactDOM.flushSync(commit);
    } else {
      commit();
    }
  };

  /**
   * Returns whether to drop an open change before `onOpenChange` hears about it.
   */
  isOpenChangeIgnored(_nextOpen, _eventDetails) {
    return false;
  }

  /**
   * Returns the trigger to report for a close request that carries none: the trigger the popup is
   * open from.
   */
  getCloseTrigger() {
    const activeTriggerId = activeTriggerIdSelector(this.state);
    if (activeTriggerId == null) {
      return undefined;
    }
    return this.context.triggerElements.getById(activeTriggerId) ?? activeTriggerElementSelector(this.state);
  }

  /**
   * Runs the store's own side effects for an accepted open change and returns the state to commit
   * with it.
   */
  prepareOpenChange(_nextOpen, _eventDetails) {
    return {};
  }

  /**
   * Applies the controlled `open` prop. A prop that matches the last request is the parent
   * accepting it, so what the request committed stays. Any other change of the prop comes from the
   * parent alone: it drops the request and what the store keeps about it, such as why its
   * transition is instant. The prop a popup mounts with is not a change.
   */
  applyOpenProp(openProp) {
    const changed = openProp !== this.appliedOpenProp;
    this.appliedOpenProp = openProp;
    if (openProp === undefined || openProp === this.state.open) {
      return;
    }
    this.update({
      ...(changed ? this.prepareOpenPropChange() : undefined),
      ...(openProp ? undefined : {
        open: false
      })
    });
  }

  /**
   * Returns the state to reset when the `open` prop changes the popup without a matching request.
   */
  prepareOpenPropChange() {
    return {};
  }

  /**
   * Returns whether to commit an open change synchronously. Hover changes are, so
   * `node.getAnimations()` sees the new state.
   */
  isCommittedSynchronously(eventDetails) {
    return eventDetails.reason === _reasons.REASONS.triggerHover;
  }

  /**
   * Clears what the open session left behind once the popup has finished closing and unmounted.
   */
  resetOnUnmount() {
    // A trigger press during the exit writes the pressed trigger and `open: true` to the store, but
    // a controlled `open` prop may not have committed yet (React 18 can run the exit completion in
    // between). `state.open` is reset when the prop closes the popup (see
    // `useOpenStateTransitions`), so `true` here means a request made since then: keep its trigger
    // instead of clearing it.
    const unmountState = {
      mounted: false,
      preventUnmountingOnClose: false
    };
    if (!this.state.open) {
      unmountState.activeTriggerId = null;
      unmountState.activeTriggerElement = null;
    }
    this.update({
      ...this.prepareUnmount(),
      ...unmountState
    });
  }

  /**
   * Runs the store's own cleanup once the popup has unmounted and returns the state to reset with
   * it.
   */
  prepareUnmount() {
    return {};
  }
}

/**
 * The `instantType` of a popup that opens on hover, such as a tooltip or a preview card. Opening on
 * focus and closing with the trigger or Escape skip the transition, and a hover change plays it.
 */
exports.BasePopupStore = BasePopupStore;
function getHoverPopupInstantType(nextOpen, reason) {
  if (nextOpen && reason === _reasons.REASONS.triggerFocus) {
    return {
      instantType: 'focus'
    };
  }
  if (!nextOpen && (reason === _reasons.REASONS.triggerPress || reason === _reasons.REASONS.escapeKey)) {
    return {
      instantType: 'dismiss'
    };
  }
  if (reason === _reasons.REASONS.triggerHover) {
    return {
      instantType: undefined
    };
  }
  return {};
}

/**
 * Whether a press comes from the keyboard or assistive technology. Those produce `detail === 0`
 * clicks, while mouse-gesture clicks (including the drag-release click a menu item synthesizes)
 * carry `detail >= 1`.
 */
function isKeyboardClick(reason, event) {
  return (reason === _reasons.REASONS.triggerPress || reason === _reasons.REASONS.itemPress) && event?.detail === 0;
}

/**
 * The `instantType` of a popup that opens on press, such as a menu or a select. A keyboard press on
 * the trigger or an item, an arrow-key list navigation open, and a close with Escape or arrow-key
 * list navigation skip the transition.
 */
function getPressPopupInstantType(nextOpen, reason, event) {
  if (isKeyboardClick(reason, event) || nextOpen && reason === _reasons.REASONS.listNavigation) {
    return 'click';
  }
  if (!nextOpen && (reason === _reasons.REASONS.escapeKey || reason === _reasons.REASONS.listNavigation || reason == null)) {
    return 'dismiss';
  }
  return undefined;
}

/**
 * Store members a detached handle-backed trigger reads or invokes for trigger registration and data
 * forwarding. `set`/`update` are included only for trigger-count and trigger-data bookkeeping; on a
 * detached (inert) store they are intentionally no-ops, so a write through them is not guaranteed to
 * be durable. Component handle-store views Pick these from their concrete store (preserving its
 * context and selectors) and add any component-specific trigger-invoked members such as `setOpen`.
 */

/**
 * The subset of a popup store that trigger registration and data forwarding rely on. Narrow enough
 * that an inert store can be passed while detached.
 */