"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getHoverIntent = getHoverIntent;
var ReactDOM = _interopRequireWildcard(require("react-dom"));
var _owner = require("@base-ui/utils/owner");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _dom = require("@floating-ui/utils/dom");
var _createBaseUIEventDetails = require("../../../internals/createBaseUIEventDetails");
var _reasons = require("../../../internals/reasons");
var _element = require("../element");
var _event = require("../event");
var _useHoverShared = require("./useHoverShared");
/**
 * Options of one trigger. Several triggers can share a popup, so each trigger passes its own
 * options with every call. Values behind `Latest` are read when they are needed, so a timer or
 * the safe polygon that runs later sees the trigger's latest props.
 */

// Only one popup at a time can block pointer events within a scope element.
const pointerEventsOwnerByScopeElement = new WeakMap();

/**
 * Decides when hovering opens and closes one popup: the open and close delays, rest detection,
 * the safe polygon between the trigger and the popup, and blocking pointer events outside them.
 *
 * Every popup with hover interactions has one, shared by all its triggers and its popup.
 * Get it with `getHoverIntent()`.
 */
class HoverIntent {
  /**
   * The pointer type of the latest trigger interaction.
   */
  pointerType = undefined;
  interactedInside = false;
  safePolygonHandler = undefined;
  blockMouseMove = true;
  blockedPointerEvents = null;
  restTimeoutPending = false;
  openChangeTimeout = new _useTimeout.Timeout();
  restTimeout = new _useTimeout.Timeout();

  /**
   * The safe polygon options of the active trigger.
   */
  handleCloseOptions = undefined;
  constructor(store) {
    this.store = store;
    // A close request while the popup is already closed isn't an open change, but it still
    // cancels a pending open. The emitter lives as long as this intent, so it needs no cleanup.
    store.context.events.on('droppedClose', () => this.cancel());
  }
  isClickLikeOpen() {
    return (0, _useHoverShared.isClickLikeOpenEvent)(this.store.context.openEvent?.type, this.interactedInside);
  }

  /**
   * Cancels a pending hover open: the open delay and rest detection.
   */
  cancelPendingOpen() {
    this.openChangeTimeout.clear();
    this.restTimeout.clear();
    this.restTimeoutPending = false;
  }

  /**
   * Stops what the triggers have in flight when the popup closes: the safe polygon, both timers
   * and rest detection. Mouse movement can't open the popup until a trigger is entered again.
   */
  cancel() {
    this.stopSafePolygon();
    this.cancelPendingOpen();
    this.blockMouseMove = true;
  }

  /**
   * Forgets the interaction once the popup has closed.
   */
  reset() {
    this.pointerType = undefined;
    this.restTimeoutPending = false;
    this.interactedInside = false;
    this.restoreOutsidePointerEvents();
  }

  /**
   * Removes the safe polygon's `mousemove` listener.
   */
  stopSafePolygon = () => {
    if (!this.safePolygonHandler) {
      return;
    }
    const doc = (0, _owner.ownerDocument)(this.store.select('anchorElement'));
    doc.removeEventListener('mousemove', this.safePolygonHandler);
    this.safePolygonHandler = undefined;
  };

  /**
   * Blocks pointer events within `scopeElement`, except on the trigger and positioner elements,
   * so the pointer can travel to the popup without hovering anything else.
   * Takes over the scope element from another popup that blocks it.
   */
  blockOutsidePointerEvents(elements) {
    const {
      scopeElement,
      triggerElement,
      positionerElement
    } = elements;
    const existingOwner = pointerEventsOwnerByScopeElement.get(scopeElement);
    if (existingOwner && existingOwner !== this) {
      existingOwner.restoreOutsidePointerEvents();
    }
    this.restoreOutsidePointerEvents();
    this.blockedPointerEvents = elements;
    pointerEventsOwnerByScopeElement.set(scopeElement, this);
    scopeElement.style.pointerEvents = 'none';
    triggerElement.style.pointerEvents = 'auto';
    positionerElement.style.pointerEvents = 'auto';
  }

  /**
   * Undoes `blockOutsidePointerEvents()`, unless another popup has taken over the scope element.
   */
  restoreOutsidePointerEvents = () => {
    const blocked = this.blockedPointerEvents;
    if (!blocked) {
      return;
    }
    const {
      scopeElement,
      triggerElement,
      positionerElement
    } = blocked;
    if (pointerEventsOwnerByScopeElement.get(scopeElement) === this) {
      scopeElement.style.removeProperty('pointer-events');
      triggerElement.style.removeProperty('pointer-events');
      positionerElement.style.removeProperty('pointer-events');
      pointerEventsOwnerByScopeElement.delete(scopeElement);
    }
    this.blockedPointerEvents = null;
  };
  onTriggerMouseEnter(event, options) {
    const {
      store
    } = this;
    this.openChangeTimeout.clear();
    this.blockMouseMove = false;
    if (options.mouseOnly && !(0, _event.isMouseLikePointerType)(this.pointerType)) {
      return;
    }

    // Only rest delay is set; there's no fallback delay.
    // This will be handled by `onTriggerMouseMove`.
    const restMsValue = (0, _useHoverShared.getRestMs)(options.restMs.current);
    const openDelay = (0, _useHoverShared.getDelay)(options.delay.current, 'open', this.pointerType);
    const eventTarget = (0, _shadowDom.getTarget)(event);
    const currentTarget = event.currentTarget ?? null;
    const currentDomReference = store.select('anchorElement');
    let triggerNode = currentTarget;

    // Wrapper/delegated mode: resolve the actual trigger from the event target.
    if ((0, _dom.isElement)(eventTarget) && !store.context.triggerElements.hasElement(eventTarget)) {
      for (const triggerElement of store.context.triggerElements.elements()) {
        if ((0, _shadowDom.contains)(triggerElement, eventTarget)) {
          triggerNode = triggerElement;
          break;
        }
      }
    }

    // Wrapper/delegated mode fallback: if the wrapper contains the active trigger,
    // treat this as re-entering that active trigger.
    if ((0, _dom.isElement)(currentTarget) && (0, _dom.isElement)(currentDomReference) && !store.context.triggerElements.hasElement(currentTarget) && (0, _shadowDom.contains)(currentTarget, currentDomReference)) {
      triggerNode = currentDomReference;
    }
    const isOverInactive = triggerNode == null ? false : this.isOverInactiveTrigger(currentDomReference, triggerNode, eventTarget);
    const isOpen = store.select('open');
    const isInClosingTransition = store.select('transitionStatus') === 'ending';
    const isHoverCloseTransition = !isOpen && isInClosingTransition && options.isHoverCloseActive.current;
    const isReenteringSameTriggerDuringCloseTransition = !isOverInactive && (0, _dom.isElement)(triggerNode) && (0, _dom.isElement)(currentDomReference) && (0, _shadowDom.contains)(currentDomReference, triggerNode) && isHoverCloseTransition;
    const isRestOnlyDelay = restMsValue > 0 && !openDelay;
    const shouldOpenImmediately = isOverInactive && (isOpen || isHoverCloseTransition) || isReenteringSameTriggerDuringCloseTransition;
    const shouldOpen = !isOpen || isOverInactive;
    const open = () => {
      if (options.shouldOpen()) {
        store.setOpen(true, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.triggerHover, event, triggerNode));
      }
    };

    // Open immediately when moving between triggers while open, or during
    // a hover-driven close transition (including same-trigger re-entry).
    if (shouldOpenImmediately) {
      // Rest detection still pending from the previous trigger must not move the popup back
      // once this trigger takes over. A click-like open skips clearing it on mouse leave.
      this.cancelPendingOpen();
      open();
      return;
    }
    if (isRestOnlyDelay || !shouldOpen) {
      return;
    }
    if (openDelay) {
      this.openChangeTimeout.start(openDelay, open);
    } else {
      open();
    }
  }
  onTriggerMouseLeave(event, options) {
    const {
      store
    } = this;
    if (this.isClickLikeOpen()) {
      this.restoreOutsidePointerEvents();
      return;
    }
    this.stopSafePolygon();
    const anchorElement = store.select('anchorElement');
    const doc = (0, _owner.ownerDocument)(anchorElement);
    this.restTimeout.clear();
    this.restTimeoutPending = false;
    const handleCloseContextBase = this.store.context.positioning ?? options.getHandleCloseContext?.();
    if ((0, _element.isTargetInsideEnabledTrigger)(event.relatedTarget, store.context.triggerElements)) {
      return;
    }
    const handleClose = options.handleClose.current;
    if (handleClose && handleCloseContextBase) {
      if (!store.select('open')) {
        this.openChangeTimeout.clear();
      }
      const currentTrigger = options.triggerElementRef.current;
      const tree = store.select('popupTree');
      this.safePolygonHandler = handleClose({
        ...handleCloseContextBase,
        tree,
        nodeId: store.select('popupNodeId'),
        x: event.clientX,
        y: event.clientY,
        onClose: () => {
          this.restoreOutsidePointerEvents();
          this.stopSafePolygon();
          if (options.enabled.current && !this.isClickLikeOpen() && currentTrigger === store.select('anchorElement')) {
            this.closeWithDelay(event, options.delay.current);
          }
        }
      });
      doc.addEventListener('mousemove', this.safePolygonHandler);
      this.safePolygonHandler(event);
      return;
    }
    if (this.pointerType !== 'touch' || !(0, _shadowDom.contains)(store.select('positionerElement'), event.relatedTarget)) {
      this.closeWithDelay(event, options.delay.current);
    }
  }
  onTriggerMouseMove(event, options) {
    const {
      store
    } = this;
    const {
      nativeEvent
    } = event;
    const trigger = event.currentTarget;
    const currentDomReference = store.select('anchorElement');
    const currentOpen = store.select('open');
    const isOverInactive = this.isOverInactiveTrigger(currentDomReference, trigger, event.target);
    if (options.mouseOnly && !(0, _event.isMouseLikePointerType)(this.pointerType)) {
      return;
    }
    if (currentOpen && isOverInactive && this.handleCloseOptions?.blockPointerEvents) {
      const positionerElement = store.select('positionerElement');
      if (positionerElement) {
        const scopeElement = this.handleCloseOptions?.getScope?.() ?? trigger.ownerDocument.body;
        this.blockOutsidePointerEvents({
          scopeElement,
          triggerElement: trigger,
          positionerElement
        });
      }
    }
    const restMsValue = (0, _useHoverShared.getRestMs)(options.restMs.current);
    if (currentOpen && !isOverInactive || restMsValue === 0) {
      return;
    }
    if (!isOverInactive && this.restTimeoutPending && event.movementX ** 2 + event.movementY ** 2 < 2) {
      return;
    }
    this.restTimeout.clear();
    const handleMouseMove = () => {
      this.restTimeoutPending = false;

      // A delayed hover open should not override a click-like open that happened
      // while the hover delay was pending.
      if (this.isClickLikeOpen()) {
        return;
      }
      const latestOpen = store.select('open');
      if (!this.blockMouseMove && (!latestOpen || isOverInactive) && options.shouldOpen()) {
        store.setOpen(true, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.triggerHover, nativeEvent, trigger));
      }
    };
    if (this.pointerType === 'touch') {
      ReactDOM.flushSync(handleMouseMove);
    } else if (isOverInactive && currentOpen) {
      handleMouseMove();
    } else {
      this.restTimeoutPending = true;
      this.restTimeout.start(restMsValue, handleMouseMove);
    }
  }

  /**
   * Blocks pointer events outside the popup and its trigger while a hover-opened popup is open,
   * if the active trigger's safe polygon asks for it.
   * Returns whether pointer events were blocked.
   */
  blockOutsidePointerEventsForPopup(triggerElement, positionerElement, tree, parentId) {
    if (!this.handleCloseOptions?.blockPointerEvents || !(0, _useHoverShared.isHoverOpenEvent)(this.store.context.openEvent?.type)) {
      return false;
    }
    const doc = (0, _owner.ownerDocument)(positionerElement);
    const parentFloating = tree?.getNode(parentId)?.context?.elements.floating;
    if (parentFloating) {
      parentFloating.style.pointerEvents = '';
    }

    // A keep-mounted submenu can appear in the tree before it opens, so a
    // cached scope or parent lookup may resolve to the submenu itself. That
    // would not shield sibling items in the parent menu.
    const previousScopeElement = this.blockedPointerEvents?.scopeElement ?? null;
    const cachedScopeElement = previousScopeElement !== positionerElement ? previousScopeElement : null;
    const parentScopeElement = parentFloating !== positionerElement ? parentFloating : null;
    const scopeElement = this.handleCloseOptions?.getScope?.() ?? cachedScopeElement ?? parentScopeElement ?? (0, _shadowDom.closest)(triggerElement, '[data-rootownerid]') ?? doc.body;
    this.blockOutsidePointerEvents({
      scopeElement,
      triggerElement,
      positionerElement
    });
    return true;
  }
  onPopupMouseEnter() {
    this.openChangeTimeout.clear();
    this.restoreOutsidePointerEvents();
  }
  onPopupMouseLeave(event, closeDelay) {
    const {
      store
    } = this;
    if ((0, _element.isTargetInsideEnabledTrigger)(event.relatedTarget, store.context.triggerElements)) {
      // If the mouse is leaving the popup for another trigger, don't explicitly close the popup
      // as it will be moved.
      return;
    }
    if (store.select('popupTree')?.descendantContains(store.select('popupNodeId'), event.relatedTarget, /* includeClosed */true)) {
      return;
    }

    // If the safePolygon handler is active, let it handle the close logic.
    if (this.safePolygonHandler) {
      this.safePolygonHandler(event);
      return;
    }
    this.restoreOutsidePointerEvents();
    if ((0, _useHoverShared.isHoverOpenEvent)(this.store.context.openEvent?.type) && !this.isClickLikeOpen()) {
      this.closeWithDelay(event, closeDelay);
    }
  }
  onPopupPointerDown(event) {
    const target = (0, _shadowDom.getTarget)(event);
    const boundary = event.currentTarget;
    if (!(0, _element.isInteractiveElement)(target, boundary)) {
      this.interactedInside = false;
      return;
    }
    const nestedTrigger = (0, _shadowDom.closest)(target, '[aria-haspopup]');
    this.interactedInside = nestedTrigger !== boundary && (0, _shadowDom.contains)(boundary, nestedTrigger);
  }
  closeWithDelay(event, delay) {
    const close = () => {
      this.store.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.triggerHover, event));
      this.store.select('popupTree')?.events.emit('nodeHoverClose', event);
    };
    const closeDelay = (0, _useHoverShared.getDelay)(delay, 'close', this.pointerType);
    if (closeDelay) {
      this.openChangeTimeout.start(closeDelay, close);
    } else {
      this.openChangeTimeout.clear();
      close();
    }
  }
  isOverInactiveTrigger(currentDomReference, currentTarget, target) {
    const allTriggers = this.store.context.triggerElements;

    // Fast path for normal usage where handlers are attached directly to triggers.
    if (allTriggers.hasElement(currentTarget)) {
      return !currentDomReference || !(0, _shadowDom.contains)(currentDomReference, currentTarget);
    }

    // Fallback for delegated/wrapper usage where currentTarget may be outside the trigger map.
    if (!(0, _dom.isElement)(target)) {
      return false;
    }
    const targetElement = target;
    return allTriggers.hasMatchingElement(trigger => (0, _shadowDom.contains)(trigger, targetElement)) && (!currentDomReference || !(0, _shadowDom.contains)(currentDomReference, targetElement));
  }
}
const hoverIntents = new WeakMap();

/**
 * Returns the popup's `HoverIntent`, creating it on first use.
 */
function getHoverIntent(store) {
  let intent = hoverIntents.get(store.context);
  if (!intent) {
    intent = new HoverIntent(store);
    hoverIntents.set(store.context, intent);
  }
  return intent;
}