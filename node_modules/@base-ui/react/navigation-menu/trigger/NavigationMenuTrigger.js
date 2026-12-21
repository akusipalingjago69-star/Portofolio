"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.NavigationMenuTrigger = void 0;
var React = _interopRequireWildcard(require("react"));
var ReactDOM = _interopRequireWildcard(require("react-dom"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _empty = require("@base-ui/utils/empty");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _safePolygon = require("../../utils/popups/interactions/safePolygon");
var _useClick = require("../../utils/popups/interactions/useClick");
var _useFloatingRootStore = require("../../utils/popups/floating-root/useFloatingRootStore");
var _useHoverTriggerInteraction = require("../../utils/popups/interactions/useHoverTriggerInteraction");
var _hoverIntent = require("../../utils/popups/interactions/hoverIntent");
var _tabbable = require("../../utils/popups/focus/tabbable");
var _event = require("../../utils/popups/event");
var _NavigationMenuItemContext = require("../item/NavigationMenuItemContext");
var _NavigationMenuRootContext = require("../root/NavigationMenuRootContext");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _constants = require("../../internals/constants");
var _FocusGuard = require("../../utils/popups/focus/FocusGuard");
var _popupStateMapping = require("../../utils/popups/popupStateMapping");
var _CompositeItem = require("../../internals/composite/item/CompositeItem");
var _useButton = require("../../internals/use-button");
var _constants2 = require("../utils/constants");
var _useFocusOutClose = require("../utils/useFocusOutClose");
var _NavigationMenuDismissContext = require("../list/NavigationMenuDismissContext");
var _mergeProps = require("../../merge-props");
var _DirectionContext = require("../../internals/direction-context/DirectionContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Opens the navigation menu popup when hovered or clicked, revealing the
 * associated content.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Navigation Menu](https://base-ui.com/react/components/navigation-menu)
 */const NavigationMenuTrigger = exports.NavigationMenuTrigger = /*#__PURE__*/React.forwardRef(function NavigationMenuTrigger(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    nativeButton = true,
    disabled = false,
    ...elementProps
  } = componentProps;
  const {
    value,
    setValue,
    mounted,
    open,
    positionerElement,
    setActivationDirection,
    setFloatingRootStore,
    popupElement,
    viewportElement,
    rootRef,
    beforeOutsideRef,
    afterOutsideRef,
    afterInsideRef,
    beforeInsideRef,
    prevTriggerElementRef,
    delay,
    closeDelay,
    orientation,
    setViewportInert,
    nested
  } = (0, _NavigationMenuRootContext.useNavigationMenuRootContext)();
  const {
    value: itemValue
  } = (0, _NavigationMenuItemContext.useNavigationMenuItemContext)();
  const nodeId = (0, _NavigationMenuRootContext.useNavigationMenuTreeContext)();
  const handleBlur = (0, _useFocusOutClose.useFocusOutClose)();
  const dismissProps = (0, _NavigationMenuDismissContext.useNavigationMenuDismissContext)();
  const direction = (0, _DirectionContext.useDirection)();
  const stickIfOpenTimeout = (0, _useTimeout.useTimeout)();
  const [triggerElement, setTriggerElement] = React.useState(null);
  const [stickIfOpen, setStickIfOpen] = React.useState(true);
  const [pointerType, setPointerType] = React.useState('');
  const triggerElementRef = React.useRef(null);
  const isActiveItem = open && value === itemValue;
  const interactionsEnabled = (positionerElement != null || value == null) && !disabled;
  const hoverPopupElement = positionerElement || viewportElement;
  const hoverInteractionsEnabled = (hoverPopupElement != null || value == null) && !disabled;
  React.useEffect(() => {
    if (!open) {
      stickIfOpenTimeout.clear();
      setPointerType('');
    }
  }, [stickIfOpenTimeout, open]);
  function handleOpenChange(nextOpen, eventDetails) {
    const isHover = eventDetails.reason === _reasons.REASONS.triggerHover;
    if (!interactionsEnabled || pointerType === 'touch' && isHover || !nextOpen && value !== itemValue) {
      return;
    }
    function changeState() {
      if (isHover) {
        // Only allow "patient" clicks to close the popup if it's open.
        // If they clicked within 500ms of the popup opening, keep it open.
        setStickIfOpen(true);
        stickIfOpenTimeout.start(_constants.PATIENT_CLICK_THRESHOLD, () => {
          setStickIfOpen(false);
        });
      }
      setValue(nextOpen ? itemValue : null, eventDetails);
      if (!nextOpen) {
        setPointerType('');
      }
    }
    if (isHover) {
      ReactDOM.flushSync(changeState);
    } else {
      changeState();
    }
  }
  const floatingRootStore = (0, _useFloatingRootStore.useFloatingRootStore)({
    open,
    onOpenChange: handleOpenChange,
    elements: {
      anchor: triggerElement,
      positionerElement: hoverPopupElement
    },
    nodeId
  });
  const hoverIntent = (0, _hoverIntent.getHoverIntent)(floatingRootStore);
  const shouldBlockSafePolygonPointerEvents = pointerType !== 'touch';
  React.useEffect(() => {
    if (!open) {
      floatingRootStore.context.openEvent = undefined;
      hoverIntent.reset();
      hoverIntent.cancelPendingOpen();
    }
    return hoverIntent.restoreOutsidePointerEvents;
  }, [floatingRootStore, hoverIntent, open]);
  const getInlineHandleCloseContext = (0, _useStableCallback.useStableCallback)(() => {
    const anchor = triggerElementRef.current;
    if (!nested || positionerElement || !anchor || !hoverPopupElement) {
      return null;
    }
    return {
      placement: getPlacementFromElements(anchor, hoverPopupElement),
      elements: {
        domReference: anchor,
        floating: hoverPopupElement
      }
    };
  });
  function getScope() {
    if (nested && positionerElement) {
      return null;
    }
    return (0, _shadowDom.closest)(triggerElementRef.current, 'ul');
  }
  const hoverProps = (0, _useHoverTriggerInteraction.useHoverTriggerInteraction)(floatingRootStore, {
    enabled: hoverInteractionsEnabled,
    move: false,
    handleClose: (0, _safePolygon.safePolygon)({
      blockPointerEvents: shouldBlockSafePolygonPointerEvents,
      getScope
    }),
    restMs: mounted && positionerElement ? 0 : delay,
    delay: {
      close: closeDelay
    },
    triggerElementRef,
    getHandleCloseContext: getInlineHandleCloseContext
  });
  const click = (0, _useClick.useClick)(floatingRootStore, {
    enabled: interactionsEnabled,
    stickIfOpen,
    toggle: isActiveItem
  });
  const referenceProps = React.useMemo(() => (0, _mergeProps.mergeProps)(click.reference, hoverProps), [click.reference, hoverProps]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (isActiveItem) {
      setFloatingRootStore(floatingRootStore);
      prevTriggerElementRef.current = triggerElement;
    }
  }, [isActiveItem, floatingRootStore, setFloatingRootStore, prevTriggerElementRef, triggerElement]);
  function handleOpenEvent(event) {
    if (disabled) {
      return;
    }
    ReactDOM.flushSync(() => {
      const currentTarget = event.currentTarget;
      const prevTriggerRect = prevTriggerElementRef.current?.getBoundingClientRect();
      if (mounted && prevTriggerRect && triggerElement) {
        const nextTriggerRect = triggerElement.getBoundingClientRect();
        if (orientation === 'horizontal' && nextTriggerRect.left !== prevTriggerRect.left) {
          setActivationDirection(nextTriggerRect.left > prevTriggerRect.left ? 'right' : 'left');
        } else if (orientation === 'vertical' && nextTriggerRect.top !== prevTriggerRect.top) {
          setActivationDirection(nextTriggerRect.top > prevTriggerRect.top ? 'down' : 'up');
        }
      }

      // Reset the `openEvent` to `undefined` when the active item changes so that a
      // `click` -> `hover` on new trigger -> `hover` back to old trigger doesn't unexpectedly
      // cause the popup to remain stuck open when leaving the old trigger.
      if (event.type !== 'click' && value != null) {
        floatingRootStore.context.openEvent = undefined;
      }
      if (pointerType === 'touch' && event.type !== 'click') {
        return;
      }

      // Keyboard open events reach this activation path after `onKeyDown` has already set
      // the value with the `listNavigation` reason.
      if (value != null && event.type !== 'keydown') {
        setValue(itemValue, (0, _createBaseUIEventDetails.createChangeEventDetails)(event.type === 'mouseenter' ? _reasons.REASONS.triggerHover : _reasons.REASONS.triggerPress, event.nativeEvent));
      }
      if (event.type === 'mouseenter' && shouldBlockSafePolygonPointerEvents && (!nested || !positionerElement) && hoverPopupElement) {
        const applyPointerEventsMutation = () => {
          const scopeElement = getScope() ?? currentTarget.ownerDocument.body;
          hoverIntent.blockOutsidePointerEvents({
            scopeElement,
            triggerElement: currentTarget,
            positionerElement: hoverPopupElement
          });
        };
        if (value != null && value !== itemValue) {
          queueMicrotask(applyPointerEventsMutation);
        } else {
          applyPointerEventsMutation();
        }
      }
    });
  }
  const state = {
    open: isActiveItem,
    disabled
  };
  function handleSetPointerType(event) {
    setPointerType(event.pointerType);
  }
  const defaultProps = {
    tabIndex: 0,
    onMouseEnter: handleOpenEvent,
    onClick: handleOpenEvent,
    onPointerEnter: handleSetPointerType,
    onPointerDown(event) {
      handleSetPointerType(event);
      hoverIntent.restoreOutsidePointerEvents();
    },
    'aria-expanded': isActiveItem,
    'aria-controls': isActiveItem ? popupElement?.id : undefined,
    [_constants2.NAVIGATION_MENU_TRIGGER_IDENTIFIER]: '',
    onFocus() {
      if (isActiveItem) {
        setViewportInert(false);
      }
    },
    onMouseLeave() {
      if (value == null) {
        hoverIntent.restoreOutsidePointerEvents();
      }
    },
    onKeyDown(event) {
      // For nested (submenu) triggers, don't intercept arrow keys that are used for
      // navigation in the parent content. The arrow keys should be handled by the
      // parent's CompositeRoot for navigating between items.
      if (nested) {
        return;
      }
      const verticalOpenKey = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const openHorizontal = orientation === 'horizontal' && event.key === 'ArrowDown';
      const openVertical = orientation === 'vertical' && event.key === verticalOpenKey;
      if (openHorizontal || openVertical) {
        setValue(itemValue, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.listNavigation, event.nativeEvent));
        handleOpenEvent(event);
        (0, _event.stopEvent)(event);
      }
    },
    onBlur: handleBlur
  };
  const {
    getButtonProps,
    buttonRef
  } = (0, _useButton.useButton)({
    disabled,
    focusableWhenDisabled: true,
    native: nativeButton
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(React.Fragment, {
    children: [/*#__PURE__*/(0, _jsxRuntime.jsx)(_CompositeItem.CompositeItem, {
      tag: "button",
      render: render,
      className: className,
      style: style,
      state: state,
      stateAttributesMapping: _popupStateMapping.pressableTriggerOpenStateMapping,
      refs: [forwardedRef, triggerElementRef, setTriggerElement, buttonRef],
      props: [referenceProps, dismissProps?.reference || _empty.EMPTY_ARRAY, defaultProps, elementProps, getButtonProps]
    }), isActiveItem && /*#__PURE__*/(0, _jsxRuntime.jsxs)(React.Fragment, {
      children: [/*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
        ref: beforeOutsideRef,
        onFocus: event => {
          if (hoverPopupElement && (0, _tabbable.isOutsideEvent)(event, hoverPopupElement)) {
            beforeInsideRef.current?.focus();
          } else {
            (0, _tabbable.getPreviousTabbable)(triggerElement)?.focus();
          }
        }
      }), /*#__PURE__*/(0, _jsxRuntime.jsx)("span", {
        "aria-owns": viewportElement?.id,
        style: _constants.ownerVisuallyHidden
      }), /*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
        ref: afterOutsideRef,
        onFocus: event => {
          if (hoverPopupElement && (0, _tabbable.isOutsideEvent)(event, hoverPopupElement)) {
            ReactDOM.flushSync(() => {
              setViewportInert(false);
            });
            (afterInsideRef.current || triggerElement)?.focus();
          } else {
            let nextTabbable = (0, _tabbable.getNextTabbable)(triggerElement);
            if (nested && !positionerElement && hoverPopupElement && nextTabbable && (0, _shadowDom.contains)(hoverPopupElement, nextTabbable)) {
              nextTabbable = (0, _tabbable.getTabbableNearElement)(afterInsideRef.current, 1);
            }
            nextTabbable?.focus();
            if ((!nested || positionerElement) && !(0, _shadowDom.contains)(rootRef.current, nextTabbable)) {
              setValue(null, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.focusOut, event.nativeEvent));
            }
          }
        }
      })]
    })]
  });
});
if (process.env.NODE_ENV !== "production") NavigationMenuTrigger.displayName = "NavigationMenuTrigger";
function getPlacementFromElements(anchorElement, positionerElement) {
  const reference = anchorElement.getBoundingClientRect();
  const floating = positionerElement.getBoundingClientRect();
  const deltaX = floating.left + floating.width / 2 - (reference.left + reference.width / 2);
  const deltaY = floating.top + floating.height / 2 - (reference.top + reference.height / 2);
  if (Math.abs(deltaX) >= Math.abs(deltaY)) {
    return deltaX >= 0 ? 'right' : 'left';
  }
  return deltaY >= 0 ? 'bottom' : 'top';
}