"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.MenuTrigger = void 0;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
var _useTimeout = require("@base-ui/utils/useTimeout");
var _owner = require("@base-ui/utils/owner");
var _fastHooks = require("@base-ui/utils/fastHooks");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _empty = require("@base-ui/utils/empty");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _safePolygon = require("../../utils/popups/interactions/safePolygon");
var _useClick = require("../../utils/popups/interactions/useClick");
var _PopupTree = require("../../utils/popups/tree/PopupTree");
var _useHoverTriggerInteraction = require("../../utils/popups/interactions/useHoverTriggerInteraction");
var _MenuRootContext = require("../root/MenuRootContext");
var _popupStateMapping = require("../../utils/popups/popupStateMapping");
var _useRenderElement = require("../../internals/useRenderElement");
var _useButton = require("../../internals/use-button/useButton");
var _getPseudoElementBounds = require("../../utils/getPseudoElementBounds");
var _CompositeRootContext = require("../../internals/composite/root/CompositeRootContext");
var _findRootOwnerId = require("../utils/findRootOwnerId");
var _usePopupHandleStore = require("../../utils/popups/usePopupHandleStore");
var _popupStoreUtils = require("../../utils/popups/popupStoreUtils");
var _useTriggerFocusGuards = require("../../utils/popups/useTriggerFocusGuards");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _reasons = require("../../internals/reasons");
var _MenubarContext = require("../../menubar/MenubarContext");
var _constants = require("../../internals/constants");
var _FocusGuard = require("../../utils/popups/focus/FocusGuard");
var _menuTreeEvents = require("../utils/menuTreeEvents");
var _jsxRuntime = require("react/jsx-runtime");
const NO_PARENT = {
  type: undefined
};

/**
 * A button that opens the menu.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Menu](https://base-ui.com/react/components/menu)
 */
const MenuTrigger = exports.MenuTrigger = (0, _fastHooks.fastComponentRef)(function MenuTrigger(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    disabled: disabledProp = false,
    nativeButton = true,
    id: idProp,
    openOnHover: openOnHoverProp,
    delay = 100,
    closeDelay = 0,
    handle,
    payload,
    ...elementProps
  } = componentProps;
  const rootContext = (0, _MenuRootContext.useMenuRootContext)(true);
  const handleStore = (0, _usePopupHandleStore.usePopupHandleStore)(handle);
  const store = handleStore ?? rootContext?.store;
  if (!store) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(85, "<Menu.Trigger> must be either used within a <Menu.Root> component or provided with a handle.") : (0, _formatErrorMessage2.default)(85));
  }
  const thisTriggerId = (0, _useBaseUiId.useBaseUiId)(idProp);
  const isTriggerActive = store.useState('isTriggerActive', thisTriggerId);
  const isOpenedByThisTrigger = store.useState('isOpenedByTrigger', thisTriggerId);
  const controlsId = store.useState('triggerControlsId', thisTriggerId);
  const triggerElementRef = React.useRef(null);
  const menubar = React.useContext(_MenubarContext.MenubarContext);
  const parent = menubar?.parent ?? NO_PARENT;
  const isInMenubar = parent.type === 'menubar';
  const compositeRootContext = (0, _CompositeRootContext.useCompositeRootContext)(true);
  const tree = (0, _PopupTree.usePopupTree)();
  const parentNodeId = (0, _PopupTree.usePopupParentNodeId)();
  const {
    registerTrigger,
    isMountedByThisTrigger
  } = (0, _popupStoreUtils.useTriggerDataForwarding)(thisTriggerId, triggerElementRef, store, {
    payload,
    closeDelay,
    parent,
    triggerTree: tree,
    triggerParentNodeId: parentNodeId,
    // Only a Menubar navigates between menus with keys pressed inside them.
    keyboardEventRelay: isInMenubar ? compositeRootContext?.relayKeyboardEvent : undefined
  });
  const storeDisabled = store.useState('disabled');
  const contextDisabled = React.useContext(_MenuRootContext.MenuDisabledContext);
  // A detached trigger outside its own root can only read the store.
  const rootDisabled = rootContext?.store === store ? contextDisabled : storeDisabled;
  const disabled = disabledProp || rootDisabled || isInMenubar && parent.context.disabled;
  const {
    getButtonProps,
    buttonRef
  } = (0, _useButton.useButton)({
    disabled,
    native: nativeButton
  });
  React.useEffect(() => {
    if (!isOpenedByThisTrigger && parent.type === undefined) {
      store.context.allowMouseUpTriggerRef.current = false;
    }
  }, [store, isOpenedByThisTrigger, parent.type]);
  const allowMouseUpTriggerTimeout = (0, _useTimeout.useTimeout)();
  const handleDocumentMouseUp = (0, _useStableCallback.useStableCallback)(mouseEvent => {
    if (!triggerElementRef.current) {
      return;
    }
    allowMouseUpTriggerTimeout.clear();
    store.context.allowMouseUpTriggerRef.current = false;
    const mouseUpTarget = (0, _shadowDom.getTarget)(mouseEvent);
    if ((0, _shadowDom.contains)(triggerElementRef.current, mouseUpTarget) || (0, _shadowDom.contains)(store.select('positionerElement'), mouseUpTarget) || mouseUpTarget === triggerElementRef.current) {
      return;
    }
    if (mouseUpTarget != null && (0, _findRootOwnerId.findRootOwnerId)(mouseUpTarget) === store.select('rootId')) {
      return;
    }
    if ((0, _getPseudoElementBounds.isMouseWithinBounds)(mouseEvent, triggerElementRef.current)) {
      return;
    }
    (0, _menuTreeEvents.getMenuTreeEvents)(store.select('popupTree')).emit('treeClose', {
      domEvent: mouseEvent,
      reason: _reasons.REASONS.cancelOpen
    });
  });
  React.useEffect(() => {
    const doc = (0, _owner.ownerDocument)(triggerElementRef.current);
    if (isOpenedByThisTrigger && store.select('lastOpenChangeReason') === _reasons.REASONS.triggerHover) {
      doc.addEventListener('mouseup', handleDocumentMouseUp, {
        once: true
      });
      return () => {
        doc.removeEventListener('mouseup', handleDocumentMouseUp);
      };
    }
    return undefined;
  }, [isOpenedByThisTrigger, handleDocumentMouseUp, store]);
  const parentMenubarHasSubmenuOpen = isInMenubar && parent.context.hasSubmenuOpen;
  const openOnHover = openOnHoverProp ?? parentMenubarHasSubmenuOpen;
  const hoverProps = (0, _useHoverTriggerInteraction.useHoverTriggerInteraction)(store, {
    enabled: openOnHover && !disabled && (!isInMenubar || parentMenubarHasSubmenuOpen && !isMountedByThisTrigger),
    handleClose: (0, _safePolygon.safePolygon)({
      blockPointerEvents: !isInMenubar
    }),
    mouseOnly: true,
    move: false,
    restMs: parent.type === undefined ? delay : undefined,
    delay: {
      close: closeDelay
    },
    triggerElementRef,
    isActiveTrigger: isTriggerActive
  });

  // Whether to ignore clicks to open the menu.
  // `lastOpenChangeReason` doesn't need to be reactive here, as we need to run this
  // only when `isOpenedByThisTrigger` changes.
  const stickIfOpen = useStickIfOpen(isOpenedByThisTrigger, store.select('lastOpenChangeReason'));
  const click = (0, _useClick.useClick)(store, {
    enabled: !disabled,
    event: isOpenedByThisTrigger && isInMenubar ? 'click' : 'mousedown',
    toggle: true,
    ignoreMouse: false,
    stickIfOpen: parent.type === undefined ? stickIfOpen : false
  });
  const rootTriggerProps = store.useState('triggerProps', isMountedByThisTrigger);
  // A filterable menu keeps real focus inside its popup and publishes what its trigger needs.
  const filterTriggerProps = store.useState('filterTriggerProps');
  const {
    handlePreFocusGuardFocus,
    handleFocusTargetFocus
  } = (0, _useTriggerFocusGuards.useTriggerFocusGuards)(store, triggerElementRef);
  const state = {
    disabled,
    open: isOpenedByThisTrigger
  };
  const ref = [forwardedRef, buttonRef, registerTrigger, triggerElementRef];
  const getProps = menubarProps => [click.reference, hoverProps ?? _empty.EMPTY_OBJECT, rootTriggerProps, {
    'aria-haspopup': 'menu',
    'aria-controls': controlsId,
    id: thisTriggerId,
    onMouseDown: event => {
      if (store.select('open')) {
        return;
      }

      // mousedown -> mouseup on menu item should not trigger it within 200ms.
      allowMouseUpTriggerTimeout.start(200, () => {
        store.context.allowMouseUpTriggerRef.current = true;
      });
      const doc = (0, _owner.ownerDocument)(event.currentTarget);
      doc.addEventListener('mouseup', handleDocumentMouseUp, {
        once: true
      });
    }
  }, filterTriggerProps, menubarProps, elementProps, getButtonProps];
  const element = (0, _useRenderElement.useRenderElement)('button', componentProps, {
    enabled: !isInMenubar,
    stateAttributesMapping: _popupStateMapping.pressableTriggerOpenStateMapping,
    state,
    ref,
    props: isInMenubar ? undefined : getProps()
  });
  if (menubar) {
    return /*#__PURE__*/(0, _jsxRuntime.jsx)(menubar.Trigger, {
      store: store,
      focusEnabled: !disabled && parentMenubarHasSubmenuOpen,
      render: render,
      className: className,
      style: style,
      state: state,
      refs: ref,
      getProps: getProps
    });
  }

  // `element` keeps its position, so React keeps its DOM node when the focus guards mount.
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(React.Fragment, {
    children: [isOpenedByThisTrigger && /*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
      ref: store.context.beforeTriggerFocusGuardRef,
      onFocus: handlePreFocusGuardFocus
    }), element, isOpenedByThisTrigger && /*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
      ref: store.context.triggerFocusTargetRef,
      onFocus: handleFocusTargetFocus
    })]
  });
});
if (process.env.NODE_ENV !== "production") MenuTrigger.displayName = "MenuTrigger";
/**
 * Determines whether to ignore clicks after a hover-open.
 */
function useStickIfOpen(open, openReason) {
  const stickIfOpenTimeout = (0, _useTimeout.useTimeout)();
  const [stickIfOpen, setStickIfOpen] = React.useState(false);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (open && openReason === _reasons.REASONS.triggerHover) {
      // Only allow "patient" clicks to close the menu if it's open.
      // If they clicked within 500ms of the menu opening, keep it open.
      setStickIfOpen(true);
      stickIfOpenTimeout.start(_constants.PATIENT_CLICK_THRESHOLD, () => {
        setStickIfOpen(false);
      });
    } else if (!open) {
      stickIfOpenTimeout.clear();
      setStickIfOpen(false);
    }
  }, [open, openReason, stickIfOpenTimeout]);
  return stickIfOpen;
}