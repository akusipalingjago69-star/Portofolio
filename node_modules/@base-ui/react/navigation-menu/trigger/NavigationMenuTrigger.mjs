'use client';

import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useTimeout } from '@base-ui/utils/useTimeout';
import { EMPTY_ARRAY } from '@base-ui/utils/empty';
import { closest, contains } from '@base-ui/utils/shadowDom';
import { safePolygon } from "../../utils/popups/interactions/safePolygon.mjs";
import { useClick } from "../../utils/popups/interactions/useClick.mjs";
import { useFloatingRootStore } from "../../utils/popups/floating-root/useFloatingRootStore.mjs";
import { useHoverTriggerInteraction } from "../../utils/popups/interactions/useHoverTriggerInteraction.mjs";
import { getHoverIntent } from "../../utils/popups/interactions/hoverIntent.mjs";
import { getTabbableNearElement, getNextTabbable, getPreviousTabbable, isOutsideEvent } from "../../utils/popups/focus/tabbable.mjs";
import { stopEvent } from "../../utils/popups/event.mjs";
import { useNavigationMenuItemContext } from "../item/NavigationMenuItemContext.mjs";
import { useNavigationMenuRootContext, useNavigationMenuTreeContext } from "../root/NavigationMenuRootContext.mjs";
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { ownerVisuallyHidden, PATIENT_CLICK_THRESHOLD } from "../../internals/constants.mjs";
import { FocusGuard } from "../../utils/popups/focus/FocusGuard.mjs";
import { pressableTriggerOpenStateMapping } from "../../utils/popups/popupStateMapping.mjs";
import { CompositeItem } from "../../internals/composite/item/CompositeItem.mjs";
import { useButton } from "../../internals/use-button/index.mjs";
import { NAVIGATION_MENU_TRIGGER_IDENTIFIER } from "../utils/constants.mjs";
import { useFocusOutClose } from "../utils/useFocusOutClose.mjs";
import { useNavigationMenuDismissContext } from "../list/NavigationMenuDismissContext.mjs";
import { mergeProps } from "../../merge-props/index.mjs";
import { useDirection } from "../../internals/direction-context/DirectionContext.mjs";

/**
 * Opens the navigation menu popup when hovered or clicked, revealing the
 * associated content.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Navigation Menu](https://base-ui.com/react/components/navigation-menu)
 */
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const NavigationMenuTrigger = /*#__PURE__*/React.forwardRef(function NavigationMenuTrigger(componentProps, forwardedRef) {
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
  } = useNavigationMenuRootContext();
  const {
    value: itemValue
  } = useNavigationMenuItemContext();
  const nodeId = useNavigationMenuTreeContext();
  const handleBlur = useFocusOutClose();
  const dismissProps = useNavigationMenuDismissContext();
  const direction = useDirection();
  const stickIfOpenTimeout = useTimeout();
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
    const isHover = eventDetails.reason === REASONS.triggerHover;
    if (!interactionsEnabled || pointerType === 'touch' && isHover || !nextOpen && value !== itemValue) {
      return;
    }
    function changeState() {
      if (isHover) {
        // Only allow "patient" clicks to close the popup if it's open.
        // If they clicked within 500ms of the popup opening, keep it open.
        setStickIfOpen(true);
        stickIfOpenTimeout.start(PATIENT_CLICK_THRESHOLD, () => {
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
  const floatingRootStore = useFloatingRootStore({
    open,
    onOpenChange: handleOpenChange,
    elements: {
      anchor: triggerElement,
      positionerElement: hoverPopupElement
    },
    nodeId
  });
  const hoverIntent = getHoverIntent(floatingRootStore);
  const shouldBlockSafePolygonPointerEvents = pointerType !== 'touch';
  React.useEffect(() => {
    if (!open) {
      floatingRootStore.context.openEvent = undefined;
      hoverIntent.reset();
      hoverIntent.cancelPendingOpen();
    }
    return hoverIntent.restoreOutsidePointerEvents;
  }, [floatingRootStore, hoverIntent, open]);
  const getInlineHandleCloseContext = useStableCallback(() => {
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
    return closest(triggerElementRef.current, 'ul');
  }
  const hoverProps = useHoverTriggerInteraction(floatingRootStore, {
    enabled: hoverInteractionsEnabled,
    move: false,
    handleClose: safePolygon({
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
  const click = useClick(floatingRootStore, {
    enabled: interactionsEnabled,
    stickIfOpen,
    toggle: isActiveItem
  });
  const referenceProps = React.useMemo(() => mergeProps(click.reference, hoverProps), [click.reference, hoverProps]);
  useIsoLayoutEffect(() => {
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
        setValue(itemValue, createChangeEventDetails(event.type === 'mouseenter' ? REASONS.triggerHover : REASONS.triggerPress, event.nativeEvent));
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
    [NAVIGATION_MENU_TRIGGER_IDENTIFIER]: '',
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
        setValue(itemValue, createChangeEventDetails(REASONS.listNavigation, event.nativeEvent));
        handleOpenEvent(event);
        stopEvent(event);
      }
    },
    onBlur: handleBlur
  };
  const {
    getButtonProps,
    buttonRef
  } = useButton({
    disabled,
    focusableWhenDisabled: true,
    native: nativeButton
  });
  return /*#__PURE__*/_jsxs(React.Fragment, {
    children: [/*#__PURE__*/_jsx(CompositeItem, {
      tag: "button",
      render: render,
      className: className,
      style: style,
      state: state,
      stateAttributesMapping: pressableTriggerOpenStateMapping,
      refs: [forwardedRef, triggerElementRef, setTriggerElement, buttonRef],
      props: [referenceProps, dismissProps?.reference || EMPTY_ARRAY, defaultProps, elementProps, getButtonProps]
    }), isActiveItem && /*#__PURE__*/_jsxs(React.Fragment, {
      children: [/*#__PURE__*/_jsx(FocusGuard, {
        ref: beforeOutsideRef,
        onFocus: event => {
          if (hoverPopupElement && isOutsideEvent(event, hoverPopupElement)) {
            beforeInsideRef.current?.focus();
          } else {
            getPreviousTabbable(triggerElement)?.focus();
          }
        }
      }), /*#__PURE__*/_jsx("span", {
        "aria-owns": viewportElement?.id,
        style: ownerVisuallyHidden
      }), /*#__PURE__*/_jsx(FocusGuard, {
        ref: afterOutsideRef,
        onFocus: event => {
          if (hoverPopupElement && isOutsideEvent(event, hoverPopupElement)) {
            ReactDOM.flushSync(() => {
              setViewportInert(false);
            });
            (afterInsideRef.current || triggerElement)?.focus();
          } else {
            let nextTabbable = getNextTabbable(triggerElement);
            if (nested && !positionerElement && hoverPopupElement && nextTabbable && contains(hoverPopupElement, nextTabbable)) {
              nextTabbable = getTabbableNearElement(afterInsideRef.current, 1);
            }
            nextTabbable?.focus();
            if ((!nested || positionerElement) && !contains(rootRef.current, nextTabbable)) {
              setValue(null, createChangeEventDetails(REASONS.focusOut, event.nativeEvent));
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