"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ToastViewport = void 0;
var React = _interopRequireWildcard(require("react"));
var _addEventListener = require("@base-ui/utils/addEventListener");
var _mergeCleanups = require("@base-ui/utils/mergeCleanups");
var _owner = require("@base-ui/utils/owner");
var _visuallyHidden = require("@base-ui/utils/visuallyHidden");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _FocusGuard = require("../../utils/popups/focus/FocusGuard");
var _ToastProviderContext = require("../provider/ToastProviderContext");
var _useRenderElement = require("../../internals/useRenderElement");
var _focusVisible = require("../utils/focusVisible");
var ToastViewportCssVars = _interopRequireWildcard(require("./ToastViewportCssVars"));
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Ends one of the interactions that pause the timers, resuming them once none remains.
 */function setAndResumeTimers(store, key, value) {
  store.set(key, value);
  if (!store.select('expandedOrOutOfFocus')) {
    store.resumeTimers();
  }
}

/**
 * A container viewport for toasts.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Toast](https://base-ui.com/react/components/toast)
 */
const ToastViewport = exports.ToastViewport = /*#__PURE__*/React.forwardRef(function ToastViewport(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    children,
    ...elementProps
  } = componentProps;
  const store = (0, _ToastProviderContext.useToastProviderContext)();
  const windowFocusTimeout = (0, _useTimeout.useTimeout)();
  const markedReadyForMouseLeaveRef = React.useRef(false);
  const touchActiveRef = React.useRef(false);
  const toasts = store.useState('toasts');
  const focused = store.useState('focused');
  const expanded = store.useState('expanded');
  const prevFocusElement = store.useState('prevFocusElement');
  const frontmostHeight = toasts[0]?.height;
  const isEmpty = toasts.length === 0;
  const hasTransitioningToasts = toasts.some(toast => toast.transitionStatus === 'ending');
  const highPriorityToasts = toasts.filter(toast => toast.priority === 'high');
  React.useEffect(() => {
    // Window focus is tracked even while empty, so toasts added in the background start paused.
    // `isEmpty` only toggles the F6 and touch listeners.
    const viewport = store.state.viewport;
    if (!viewport) {
      return undefined;
    }
    const win = (0, _owner.ownerWindow)(viewport);
    const doc = (0, _owner.ownerDocument)(viewport);

    // Listen globally for F6 so we can force-focus the viewport.
    function handleGlobalKeyDown(event) {
      // Skip presses another viewport already handled.
      if (event.key !== 'F6' || event.defaultPrevented) {
        return;
      }
      event.preventDefault();
      // Set the restore target before focusing: consumer focus handlers may close the toasts.
      store.set('prevFocusElement', (0, _shadowDom.activeElement)(doc));
      // `handleFocus` pauses only on visible focus, which script focus doesn't get everywhere.
      viewport?.focus({
        preventScroll: true,
        focusVisible: true
      });
    }
    function handleWindowBlur(event) {
      if ((0, _shadowDom.getTarget)(event) !== win) {
        return;
      }
      windowFocusTimeout.clear();
      store.set('isWindowFocused', false);
      store.pauseTimers();
    }
    function handleWindowFocus(event) {
      if (event.relatedTarget) {
        return;
      }

      // This capture listener also sees element focus, e.g. a click on a toast while nothing
      // had focus. Wait for `handleFocus` so keyboard focus inside the viewport keeps the pause,
      // and resume after the flag flips so toasts added in between start running too.
      windowFocusTimeout.start(0, () => setAndResumeTimers(store, 'isWindowFocused', true));
    }
    return (0, _mergeCleanups.mergeCleanups)((0, _addEventListener.addEventListener)(win, 'blur', handleWindowBlur, true), (0, _addEventListener.addEventListener)(win, 'focus', handleWindowFocus, true), !isEmpty && (0, _addEventListener.addEventListener)(win, 'keydown', handleGlobalKeyDown), !isEmpty && (0, _addEventListener.addEventListener)(doc, 'pointerdown', store.handleDocumentPointerDown, true));
  }, [store, windowFocusTimeout, isEmpty]);
  function handleFocusGuard(event) {
    // If we're coming off the container, move to the first toast that can hold
    // focus, skipping toasts that are animating out or inert because they're limited.
    const firstFocusableToast = event.relatedTarget === store.state.viewport ? toasts.find(toast => toast.transitionStatus !== 'ending' && !toast.limited) : undefined;
    if (firstFocusableToast) {
      firstFocusableToast.ref?.current?.focus();
    } else {
      store.restoreFocusToPrevElement();
    }
  }
  function handleKeyDown(event) {
    if (event.defaultPrevented) {
      return;
    }
    const isF6 = event.key === 'F6';
    if (isF6) {
      // Keep F6 pressed inside the viewport away from the global F6 listeners (including this
      // one's), which would pull focus back to the viewport. Without a return target, leave the
      // default action to the browser.
      event.stopPropagation();
    }
    if ((isF6 || event.key === 'Tab' && event.shiftKey && (0, _shadowDom.getTarget)(event.nativeEvent) === store.state.viewport) && store.state.prevFocusElement && store.restoreFocusToPrevElement()) {
      // Cancel only if focus moved: a hidden or disabled return target leaves the
      // browser free to move focus. `handleBlur` resumes the timers.
      event.preventDefault();
    }
  }
  function flushMouseLeave() {
    const hasEndingToasts = store.state.toasts.some(toast => toast.transitionStatus === 'ending');
    if (hasEndingToasts || touchActiveRef.current || !markedReadyForMouseLeaveRef.current) {
      return;
    }

    // Apply any mouseleave that was deferred until transitions finished.
    setAndResumeTimers(store, 'hovering', false);
    markedReadyForMouseLeaveRef.current = false;
  }
  React.useEffect(flushMouseLeave, [hasTransitioningToasts, store]);
  const handleDocumentMouseOver = (0, _useStableCallback.useStableCallback)(event => {
    if (store.state.hovering && !(0, _shadowDom.contains)(store.state.viewport, (0, _shadowDom.getTarget)(event))) {
      handleMouseLeave();
    }
  });
  React.useEffect(() => {
    const viewport = store.state.viewport;
    if (!expanded || !viewport) {
      return undefined;
    }

    // When the toast under the pointer is removed, the browser sends no `mouseout` from the
    // viewport, so React never calls `onMouseLeave`. The next `mouseover` outside the viewport
    // is the only sign that the pointer has left.
    return (0, _addEventListener.addEventListener)((0, _owner.ownerDocument)(viewport), 'mouseover', handleDocumentMouseOver, true);
  }, [expanded, store, handleDocumentMouseOver]);
  function handleMouseEnter() {
    store.pauseTimers();
    store.set('hovering', true);
    markedReadyForMouseLeaveRef.current = false;
  }
  function handleMouseLeave() {
    // Defer to `flushMouseLeave`: while toasts are transitioning out or a touch gesture is active it
    // records the intent and collapses later; otherwise it collapses immediately.
    markedReadyForMouseLeaveRef.current = true;
    flushMouseLeave();
  }
  function handlePointerDown(event) {
    // The browser moves focus after `pointerdown`, so this still sees the previous element.
    store.recordPointerFocusOrigin();
    if (event.pointerType === 'touch') {
      touchActiveRef.current = true;
    }
  }
  function handlePointerEnd(event) {
    if (event.pointerType !== 'touch') {
      return;
    }
    touchActiveRef.current = false;
    flushMouseLeave();
  }
  function handleFocus() {
    if (focused) {
      return;
    }

    // Only set focused when the active element is focus-visible.
    // This prevents the viewport from staying expanded when clicking inside without
    // keyboard navigation.
    const activeEl = (0, _shadowDom.activeElement)((0, _owner.ownerDocument)(store.state.viewport));
    if ((0, _shadowDom.contains)(store.state.viewport, activeEl) && (0, _focusVisible.isFocusVisible)(activeEl)) {
      store.set('focused', true);
      store.pauseTimers();
    }
  }
  function handleBlur(event) {
    if (!focused || (0, _shadowDom.contains)(store.state.viewport, event.relatedTarget)) {
      return;
    }
    setAndResumeTimers(store, 'focused', false);
  }
  const defaultProps = {
    tabIndex: -1,
    role: 'region',
    'aria-live': 'polite',
    'aria-atomic': false,
    'aria-relevant': 'additions text',
    'aria-label': 'Notifications',
    onMouseEnter: handleMouseEnter,
    onMouseMove: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onKeyDown: handleKeyDown,
    onClick: handleFocus,
    onPointerDown: handlePointerDown,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
    style: {
      [ToastViewportCssVars.frontmostHeight]: frontmostHeight ? `${frontmostHeight}px` : undefined
    }
  };
  const state = {
    expanded
  };
  const focusGuard = !isEmpty && prevFocusElement && /*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
    onFocus: handleFocusGuard
  });
  const element = (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: [forwardedRef, store.setViewport],
    state,
    props: [defaultProps, elementProps, {
      children: /*#__PURE__*/(0, _jsxRuntime.jsxs)(React.Fragment, {
        children: [focusGuard, children, focusGuard]
      })
    }]
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(React.Fragment, {
    children: [focusGuard, element, !focused && highPriorityToasts.length > 0 && /*#__PURE__*/(0, _jsxRuntime.jsx)("div", {
      style: _visuallyHidden.visuallyHidden,
      children: highPriorityToasts.map(toast => /*#__PURE__*/(0, _jsxRuntime.jsxs)("div", {
        role: "alert",
        "aria-atomic": true,
        children: [/*#__PURE__*/(0, _jsxRuntime.jsx)("div", {
          children: toast.title
        }), /*#__PURE__*/(0, _jsxRuntime.jsx)("div", {
          children: toast.description
        })]
      }, toast.id))
    })]
  });
});
if (process.env.NODE_ENV !== "production") ToastViewport.displayName = "ToastViewport";