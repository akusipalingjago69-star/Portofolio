"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.MenuPositioner = void 0;
var React = _interopRequireWildcard(require("react"));
var _inertValue = require("@base-ui/utils/inertValue");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _PopupTree = require("../../utils/popups/tree/PopupTree");
var _MenuPositionerContext = require("./MenuPositionerContext");
var _MenuRootContext = require("../root/MenuRootContext");
var _CompositeList = require("../../internals/composite/list/CompositeList");
var _InternalBackdrop = require("../../utils/popups/InternalBackdrop");
var _MenuPortalContext = require("../portal/MenuPortalContext");
var _constants = require("../../internals/constants");
var _ContextMenuRootContext = require("../../context-menu/root/ContextMenuRootContext");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _menuTreeEvents = require("../utils/menuTreeEvents");
var _useTriggerSwitchTransition = require("../../internals/useTriggerSwitchTransition");
var _popupPositioner = require("../../utils/popups/popupPositioner");
var _useAnchoredPopupScrollLock = require("../../utils/popups/useAnchoredPopupScrollLock");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Positions the menu popup against the trigger.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Menu](https://base-ui.com/react/components/menu)
 */const MenuPositioner = exports.MenuPositioner = /*#__PURE__*/React.forwardRef(function MenuPositioner(componentProps, forwardedRef) {
  const {
    store,
    virtualFocus,
    syncHighlightedItem
  } = (0, _MenuRootContext.useMenuRootContext)();
  const keepMounted = (0, _MenuPortalContext.useMenuPortalContext)();
  const contextMenuContext = (0, _ContextMenuRootContext.useContextMenuRootContext)(true);
  const parent = store.useState('parent');
  const floatingTreeRoot = store.useState('popupTree');
  const menuEvents = (0, _menuTreeEvents.getMenuTreeEvents)(floatingTreeRoot);
  const modal = store.useState('modal');
  const openMethod = store.useState('openMethod');
  const triggerElement = store.useState('activeTriggerElement');
  const positionerElement = store.useState('positionerElement');
  const lastOpenChangeReason = store.useState('lastOpenChangeReason');
  const floatingNodeId = store.useState('popupNodeId');
  const floatingParentNodeId = store.useState('popupParentNodeId');
  const domReference = store.useState('anchorElement');
  let {
    anchor,
    side,
    sideOffset,
    align,
    alignOffset
  } = componentProps;
  if (parent.type !== undefined) {
    align ??= 'start';
  }
  if (parent.type === 'context-menu') {
    anchor ??= parent.context?.anchor;
    if (!side && align !== 'center') {
      alignOffset ??= 2;
      sideOffset ??= -5;
    }
  } else if (parent.type === 'menu') {
    side ??= 'inline-end';
  } else if (parent.type === 'menubar') {
    side ??= parent.context.orientation === 'vertical' ? 'inline-end' : 'bottom';
  }
  const defaultCollisionAvoidance = parent.type === 'menu' ? _constants.POPUP_COLLISION_AVOIDANCE : _constants.DROPDOWN_COLLISION_AVOIDANCE;
  const collisionAvoidance = componentProps.collisionAvoidance ?? defaultCollisionAvoidance;
  const contextMenu = parent.type === 'context-menu';
  const {
    element,
    positioning: positioner,
    open,
    mounted
  } = (0, _popupPositioner.usePopupPositioner)(store, componentProps, {
    forwardedRef,
    keepMounted,
    positioning: {
      anchor,
      collisionAvoidance,
      positionMethod: contextMenuContext ? 'fixed' : componentProps.positionMethod,
      side,
      sideOffset,
      align,
      alignOffset,
      arrowPadding: contextMenu ? 0 : componentProps.arrowPadding,
      shift: contextMenu ? {
        crossAxis: !('side' in collisionAvoidance && collisionAvoidance.side === 'flip'),
        rootBoundary: 'layoutViewport'
      } : undefined,
      lazyFlip: virtualFocus ? 'placement' : false
    },
    state: {
      nested: parent.type === 'menu'
    }
  });
  React.useEffect(() => {
    function onMenuOpenChange(details) {
      if (details.open) {
        if (details.parentNodeId === floatingNodeId) {
          store.set('hoverEnabled', false);
        }
        // A submenu that is already closed has nothing to close, and a dropped close would cancel
        // a hover open it has pending. This mirrors the drop rule in `setOpen`.
        if (details.nodeId !== floatingNodeId && details.parentNodeId === store.select('popupParentNodeId') && (store.state.open || store.state.openProp)) {
          store.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.siblingOpen));
        }
      }
    }
    menuEvents.on('nodeOpenChange', onMenuOpenChange);
    return () => {
      menuEvents.off('nodeOpenChange', onMenuOpenChange);
    };
  }, [store, menuEvents, floatingNodeId]);
  React.useEffect(() => {
    if (store.select('popupParentNodeId') == null) {
      return undefined;
    }
    function onParentClose(details) {
      if (details.open || details.nodeId !== store.select('popupParentNodeId')) {
        return;
      }
      const reason = details.reason ?? _reasons.REASONS.siblingOpen;
      store.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(reason));
    }
    menuEvents.on('nodeOpenChange', onParentClose);
    return () => {
      menuEvents.off('nodeOpenChange', onParentClose);
    };
  }, [menuEvents, store]);
  const closeTimeout = (0, _useTimeout.useTimeout)();

  // Clear pending close timeout when the menu closes.
  React.useEffect(() => {
    if (!open) {
      closeTimeout.clear();
    }
  }, [open, closeTimeout]);

  // Close unrelated child submenus when hovering a different item in the parent menu.
  React.useEffect(() => {
    function onItemHover(event) {
      // If an item within our parent menu is hovered, and this menu's trigger is not that item,
      // close this submenu. This ensures hovering a different item in the parent closes other branches.
      if (!open || event.nodeId !== store.select('popupParentNodeId')) {
        return;
      }
      if (event.target && triggerElement && triggerElement !== event.target) {
        const delay = store.select('closeDelay');
        if (delay > 0) {
          if (!closeTimeout.isStarted()) {
            closeTimeout.start(delay, () => {
              store.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.siblingOpen));
            });
          }
        } else {
          store.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.siblingOpen));
        }
      } else {
        // User re-hovered the submenu trigger, cancel pending close.
        closeTimeout.clear();
      }
    }
    menuEvents.on('nodeItemHover', onItemHover);
    return () => {
      menuEvents.off('nodeItemHover', onItemHover);
    };
  }, [menuEvents, open, triggerElement, store, closeTimeout]);
  React.useEffect(() => {
    const eventDetails = {
      open,
      nodeId: floatingNodeId,
      parentNodeId: floatingParentNodeId,
      reason: store.select('lastOpenChangeReason')
    };
    menuEvents.emit('nodeOpenChange', eventDetails);
  }, [menuEvents, open, store, floatingNodeId, floatingParentNodeId]);
  (0, _useTriggerSwitchTransition.useTriggerSwitchTransition)({
    store,
    domReference,
    positionerElement,
    open
  });

  // The `modal` state is only true for a root or context menu, so the two cases don't overlap.
  const isModal = parent.type === 'menubar' && parent.context.modal || modal && lastOpenChangeReason !== _reasons.REASONS.triggerHover;
  (0, _useAnchoredPopupScrollLock.useAnchoredPopupScrollLock)(open && isModal, openMethod === 'touch', positionerElement, triggerElement);

  // cuts a hole in the backdrop to allow pointer interaction with the menubar or dropdown menu trigger element
  let backdropCutout = null;
  if (parent.type === 'menubar') {
    backdropCutout = parent.context.contentElement;
  } else if (parent.type === undefined) {
    backdropCutout = triggerElement;
  }
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(_MenuPositionerContext.MenuPositionerContext.Provider, {
    value: positioner,
    children: [mounted && isModal && /*#__PURE__*/(0, _jsxRuntime.jsx)(_InternalBackdrop.InternalBackdrop, {
      ref: parent.type === 'context-menu' ? parent.context.internalBackdropRef : null,
      inert: (0, _inertValue.inertValue)(!open),
      cutout: backdropCutout
    }), /*#__PURE__*/(0, _jsxRuntime.jsx)(_PopupTree.PopupTreeNode, {
      id: floatingNodeId,
      children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_CompositeList.CompositeList, {
        elementsRef: store.context.itemDomElements,
        labelsRef: store.context.itemLabels,
        onMapChange: syncHighlightedItem,
        children: element
      })
    })]
  });
});
if (process.env.NODE_ENV !== "production") MenuPositioner.displayName = "MenuPositioner";