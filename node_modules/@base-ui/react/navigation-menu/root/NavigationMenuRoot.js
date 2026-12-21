"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.NavigationMenuRoot = void 0;
var React = _interopRequireWildcard(require("react"));
var _dom = require("@floating-ui/utils/dom");
var _useControlled = require("@base-ui/utils/useControlled");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _owner = require("@base-ui/utils/owner");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _PopupTree = require("../../utils/popups/tree/PopupTree");
var _useRenderElement = require("../../internals/useRenderElement");
var _NavigationMenuRootContext = require("./NavigationMenuRootContext");
var _useOpenChangeComplete = require("../../internals/useOpenChangeComplete");
var _useUnmountAfterClose = require("../../internals/useUnmountAfterClose");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _jsxRuntime = require("react/jsx-runtime");
const blockedReturnFocusReasons = new Set([_reasons.REASONS.triggerHover, _reasons.REASONS.outsidePress, _reasons.REASONS.focusOut]);

/**
 * Groups all parts of the navigation menu.
 * Renders a `<nav>` element at the root, or `<div>` element when nested.
 *
 * Documentation: [Base UI Navigation Menu](https://base-ui.com/react/components/navigation-menu)
 */
const NavigationMenuRoot = exports.NavigationMenuRoot = /*#__PURE__*/React.forwardRef(function NavigationMenuRoot(componentProps, forwardedRef) {
  const {
    defaultValue = null,
    value: valueParam,
    onValueChange,
    actionsRef,
    delay = 50,
    closeDelay = 50,
    orientation = 'horizontal',
    onOpenChangeComplete,
    className,
    render,
    style,
    ...elementProps
  } = componentProps;
  const parentRootContext = (0, _NavigationMenuRootContext.useNavigationMenuRootContext)(true);
  const nested = parentRootContext != null;
  const popupParentNodeId = (0, _PopupTree.usePopupParentNodeId)();
  const [value, setValueUnwrapped] = (0, _useControlled.useControlled)({
    controlled: valueParam,
    default: defaultValue,
    name: 'NavigationMenu',
    state: 'value'
  });

  // Derive open state from value being non-nullish
  const open = value != null;
  const closeReasonRef = React.useRef(undefined);
  const rootRef = React.useRef(null);
  const [positionerElement, setPositionerElement] = React.useState(null);
  const [popupElement, setPopupElement] = React.useState(null);
  const [viewportElement, setViewportElement] = React.useState(null);
  const [viewportTargetElement, setViewportTargetElement] = React.useState(null);
  const [activationDirection, setActivationDirection] = React.useState(null);
  const [floatingRootStore, setFloatingRootStore] = React.useState(undefined);
  const [viewportInert, setViewportInert] = React.useState(false);
  const prevTriggerElementRef = React.useRef(null);
  const currentContentRef = React.useRef(null);
  const beforeInsideRef = React.useRef(null);
  const afterInsideRef = React.useRef(null);
  const beforeOutsideRef = React.useRef(null);
  const afterOutsideRef = React.useRef(null);
  const [preventUnmountOnClose, setPreventUnmountOnClose] = React.useState(false);
  const {
    mounted,
    transitionStatus,
    preventUnmountingOnClose,
    forceUnmount: handleUnmount
  } = (0, _useUnmountAfterClose.useUnmountAfterClose)({
    open,
    ref: {
      current: popupElement
    },
    preventUnmountOnClose,
    setPreventUnmountOnClose,
    onUnmount() {
      const doc = (0, _owner.ownerDocument)(rootRef.current);
      const activeEl = (0, _shadowDom.activeElement)(doc);
      if (!blockedReturnFocusReasons.has(closeReasonRef.current) && (0, _dom.isHTMLElement)(prevTriggerElementRef.current) && (activeEl === (0, _owner.ownerDocument)(popupElement).body || (0, _shadowDom.contains)(popupElement, activeEl)) && popupElement) {
        prevTriggerElementRef.current.focus({
          preventScroll: true
        });
        prevTriggerElementRef.current = undefined;
      }
      onOpenChangeComplete?.(false);
      setActivationDirection(null);
      setFloatingRootStore(undefined);
      currentContentRef.current = null;
      closeReasonRef.current = undefined;
    }
  });

  // The viewport target may be the animated element instead of the popup.
  (0, _useOpenChangeComplete.useOpenChangeComplete)({
    enabled: mounted && !open && !preventUnmountingOnClose,
    open,
    ref: {
      current: viewportTargetElement
    },
    onComplete() {
      if (!open) {
        handleUnmount();
      }
    }
  });
  React.useEffect(() => {
    setViewportInert(false);
  }, [value]);
  const setValue = (0, _useStableCallback.useStableCallback)((nextValue, eventDetails) => {
    if (nextValue == null) {
      closeReasonRef.current = eventDetails.reason;
    }
    const changeEventDetails = eventDetails;
    // Navigation Menu only takes the request from `onValueChange` itself, not after an `await`.
    let unmountPrevented = false;
    changeEventDetails.preventUnmountOnClose = () => {
      unmountPrevented = true;
    };
    if (nextValue !== value) {
      onValueChange?.(nextValue, changeEventDetails);
    }
    if (eventDetails.isCanceled) {
      return;
    }
    if (nextValue == null) {
      // A redundant close (for example the trigger's blur after an imperative close) skips
      // `onValueChange`, so it can't opt out again and must not discard the recorded opt-out.
      if (value != null) {
        setPreventUnmountOnClose(unmountPrevented);
      }
      setActivationDirection(null);
      setFloatingRootStore(undefined);
    }
    setValueUnwrapped(nextValue);
    if (parentRootContext && nextValue == null && eventDetails.reason === _reasons.REASONS.linkPress) {
      parentRootContext.setValue(null, eventDetails);
    }
  });
  React.useImperativeHandle(actionsRef, () => ({
    unmount: handleUnmount,
    close: () => setValue(null, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.imperativeAction))
  }), [handleUnmount, setValue]);
  const contextActivationDirection = open ? activationDirection : null;
  const contextValue = React.useMemo(() => ({
    open,
    value,
    setValue,
    mounted,
    transitionStatus,
    positionerElement,
    setPositionerElement,
    popupElement,
    setPopupElement,
    viewportElement,
    setViewportElement,
    viewportTargetElement,
    setViewportTargetElement,
    activationDirection: contextActivationDirection,
    setActivationDirection,
    floatingRootStore,
    setFloatingRootStore,
    currentContentRef,
    nested,
    rootRef,
    beforeInsideRef,
    afterInsideRef,
    beforeOutsideRef,
    afterOutsideRef,
    prevTriggerElementRef,
    delay,
    closeDelay,
    orientation,
    viewportInert,
    setViewportInert
  }), [open, value, setValue, mounted, transitionStatus, positionerElement, popupElement, viewportElement, viewportTargetElement, contextActivationDirection, floatingRootStore, nested, delay, closeDelay, orientation, viewportInert]);
  const jsx = /*#__PURE__*/(0, _jsxRuntime.jsx)(_NavigationMenuRootContext.NavigationMenuRootContext.Provider, {
    value: contextValue,
    children: /*#__PURE__*/(0, _jsxRuntime.jsx)(TreeContext, {
      componentProps: componentProps,
      elementProps: elementProps,
      forwardedRef: forwardedRef
    })
  });

  // Reuse the popup tree for nested menus and menus inside other popups.
  return nested || popupParentNodeId != null ? jsx : /*#__PURE__*/(0, _jsxRuntime.jsx)(_PopupTree.PopupTree, {
    children: jsx
  });
});
if (process.env.NODE_ENV !== "production") NavigationMenuRoot.displayName = "NavigationMenuRoot";
function TreeContext(props) {
  const nodeId = (0, _PopupTree.usePopupNodeId)();
  const {
    rootRef,
    nested,
    open
  } = (0, _NavigationMenuRootContext.useNavigationMenuRootContext)();
  const state = {
    open,
    nested
  };
  const element = (0, _useRenderElement.useRenderElement)(nested ? 'div' : 'nav', props.componentProps, {
    state,
    ref: [props.forwardedRef, rootRef],
    props: props.elementProps
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_NavigationMenuRootContext.NavigationMenuTreeContext.Provider, {
    value: nodeId,
    children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_PopupTree.PopupTreeNode, {
      id: nodeId,
      children: element
    })
  });
}