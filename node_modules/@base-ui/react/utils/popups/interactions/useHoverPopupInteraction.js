"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useHoverPopupInteraction = useHoverPopupInteraction;
var React = _interopRequireWildcard(require("react"));
var _addEventListener = require("@base-ui/utils/addEventListener");
var _mergeCleanups = require("@base-ui/utils/mergeCleanups");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _dom = require("@floating-ui/utils/dom");
var _createBaseUIEventDetails = require("../../../internals/createBaseUIEventDetails");
var _reasons = require("../../../internals/reasons");
var _hoverIntent = require("./hoverIntent");
/**
 * Provides hover interactions that should be attached to the popup's positioner element.
 */
function useHoverPopupInteraction(store, parameters = {}) {
  const {
    enabled = true,
    closeDelay: closeDelayProp = 0
  } = parameters;
  const open = store.useState('open');
  const positionerElement = store.useState('positionerElement');
  const anchorElement = store.useState('anchorElement');
  const tree = store.useState('popupTree');
  // The node whose open descendants keep this popup open: its own node, or for a popup that
  // doesn't register one, the node it's nested in.
  const nodeId = store.useState('popupNodeId');
  const parentNodeId = store.useState('popupParentNodeId');
  const ownerNodeId = nodeId ?? parentNodeId;
  const intent = (0, _hoverIntent.getHoverIntent)(store);
  const childClosedTimeout = (0, _useTimeout.useTimeout)();
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!open) {
      intent.reset();
    }
  }, [open, intent]);
  React.useEffect(() => () => {
    intent.cancelPendingOpen();
    intent.restoreOutsidePointerEvents();
  }, [intent]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!enabled) {
      return undefined;
    }
    if (open && (0, _dom.isElement)(anchorElement) && positionerElement && intent.blockOutsidePointerEventsForPopup(anchorElement, positionerElement, tree, ownerNodeId)) {
      return intent.restoreOutsidePointerEvents;
    }
    return undefined;
  }, [enabled, open, anchorElement, positionerElement, intent, tree, ownerNodeId]);
  React.useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    function hasParentChildren() {
      return !!(ownerNodeId && tree?.descendants(ownerNodeId).length);
    }
    function onFloatingMouseEnter() {
      intent.onPopupMouseEnter();
      childClosedTimeout.clear();
      tree?.events.off('nodeHoverClose', onNodeClosed);
    }
    function onFloatingMouseLeave(event) {
      if (hasParentChildren() && tree) {
        tree.events.on('nodeHoverClose', onNodeClosed);
        return;
      }
      intent.onPopupMouseLeave(event, closeDelayProp);
    }
    function onPopupPointerDown(event) {
      intent.onPopupPointerDown(event);
    }
    function onNodeClosed(event) {
      if (!tree || !ownerNodeId || hasParentChildren()) {
        return;
      }
      // Allow the mouseenter event to fire in case child was closed because mouse moved into parent.
      childClosedTimeout.start(0, () => {
        tree.events.off('nodeHoverClose', onNodeClosed);
        store.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.triggerHover, event));
        tree.events.emit('nodeHoverClose', event);
      });
    }
    const floating = positionerElement;
    return (0, _mergeCleanups.mergeCleanups)(floating && (0, _addEventListener.addEventListener)(floating, 'mouseenter', onFloatingMouseEnter), floating && (0, _addEventListener.addEventListener)(floating, 'mouseleave', onFloatingMouseLeave), floating && (0, _addEventListener.addEventListener)(floating, 'pointerdown', onPopupPointerDown, true), () => {
      tree?.events.off('nodeHoverClose', onNodeClosed);
    });
  }, [enabled, positionerElement, store, closeDelayProp, intent, tree, ownerNodeId, childClosedTimeout]);
}