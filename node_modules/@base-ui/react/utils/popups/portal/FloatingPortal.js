"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.FloatingPortal = void 0;
exports.useFloatingPortalNode = useFloatingPortalNode;
exports.usePortalContext = void 0;
var React = _interopRequireWildcard(require("react"));
var ReactDOM = _interopRequireWildcard(require("react-dom"));
var _dom = require("@floating-ui/utils/dom");
var _addEventListener = require("@base-ui/utils/addEventListener");
var _mergeCleanups = require("@base-ui/utils/mergeCleanups");
var _useId = require("@base-ui/utils/useId");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _FocusGuard = require("../focus/FocusGuard");
var _tabbable = require("../focus/tabbable");
var _createBaseUIEventDetails = require("../../../internals/createBaseUIEventDetails");
var _reasons = require("../../../internals/reasons");
var _createAttribute = require("../createAttribute");
var _useRenderElement = require("../../../internals/useRenderElement");
var _constants = require("../../../internals/constants");
var _createFlushBeforePaint = require("../../../internals/createFlushBeforePaint");
var _jsxRuntime = require("react/jsx-runtime");
const PortalContext = /*#__PURE__*/React.createContext(null);
if (process.env.NODE_ENV !== "production") PortalContext.displayName = "PortalContext";
const usePortalContext = () => React.useContext(PortalContext);
exports.usePortalContext = usePortalContext;
const attr = (0, _createAttribute.createAttribute)('portal');
// A separate queue: a shared batch could run an animation completion that removes the container
// before this read commits.
const flushContainerUpdates = (0, _createFlushBeforePaint.createFlushBeforePaint)();
function PortalContent(props) {
  const {
    node
  } = props;
  // This mounts together with its portal element, whose ref sets `node` only after the commit.
  // When the portal element is replaced (a new `render` element or container), this remounts
  // while `node` still holds the old element, which is removed in the same commit. Portaling
  // into it would mount `children` there and remount them once the new ref is set, so a
  // `node` present at mount is skipped.
  const [staleNode] = React.useState(node);
  return node && node !== staleNode ? /*#__PURE__*/ReactDOM.createPortal(props.children, node) : null;
}
function useFloatingPortalNode(props) {
  const {
    ref,
    container: containerProp,
    componentProps,
    elementProps,
    children
  } = props;
  const uniqueId = (0, _useId.useId)();
  const portalContext = usePortalContext();
  const parentPortalNode = portalContext?.portalNode;
  const [containerElement, setContainerElement] = React.useState(null);
  const [portalNode, setPortalNode] = React.useState(null);
  const setPortalNodeRef = (0, _useStableCallback.useStableCallback)(node => {
    if (node !== null) {
      // the useIsoLayoutEffect below watching containerProp / parentPortalNode
      // sets setPortalNode(null) when the container becomes null or changes.
      // So even though the ref callback now ignores null, the portal node still gets cleared.
      setPortalNode(node);
    }
  });
  const containerRef = React.useRef(null);
  const [containerCheck, setContainerCheck] = React.useState(0);
  const pendingResolveRef = React.useRef(null);

  // Must run before the effect below, or a mount would consume its own pending resolve.
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    const resolve = pendingResolveRef.current;
    if (resolve) {
      pendingResolveRef.current = null;
      // The retry committed, so refs are attached. Resolve after cascading layout updates.
      flushContainerUpdates(resolve);
    }
  }, [containerCheck]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    // Wait for the container to be resolved if explicitly `null`.
    if (containerProp === null) {
      if (containerRef.current) {
        containerRef.current = null;
        setPortalNode(null);
        setContainerElement(null);
      }
      return undefined;
    }
    let cancelled = false;
    function resolveContainer() {
      if (cancelled) {
        return;
      }
      const resolvedContainer = (containerProp && ((0, _dom.isNode)(containerProp) ? containerProp : containerProp.current)) ?? parentPortalNode ?? document.body;
      if (containerRef.current !== resolvedContainer) {
        containerRef.current = resolvedContainer;
        setPortalNode(null);
        setContainerElement(resolvedContainer);
      }
    }
    if (containerProp && !(0, _dom.isNode)(containerProp) && !containerProp.current) {
      // Ancestor and later sibling refs attach after this effect. Wait for the retry to commit:
      // React defers it while it prepares a ViewTransition, and flushSync would cancel that.
      pendingResolveRef.current = resolveContainer;
      setContainerCheck(value => value + 1);
    } else {
      resolveContainer();
    }
    return () => {
      cancelled = true;
      // A hidden Activity or Suspense subtree can unmount effects before the retry commits.
      if (pendingResolveRef.current === resolveContainer) {
        pendingResolveRef.current = null;
      }
    };
  }, [containerProp, parentPortalNode]);
  const portalElement = (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: [ref, setPortalNodeRef],
    props: [{
      id: uniqueId,
      [attr]: ''
    }, elementProps]
  });
  const portalProps = /*#__PURE__*/React.isValidElement(portalElement) ? portalElement.props : null;
  const content = /*#__PURE__*/(0, _jsxRuntime.jsx)(PortalContent, {
    node: portalNode,
    children: children
  });
  let portalSubtree = null;
  if (containerElement && portalElement) {
    // This `createPortal` call injects `portalElement` into the `container`.
    portalSubtree = portalProps && typeof portalElement.type === 'string' && attr in portalProps ? (/*#__PURE__*/ReactDOM.createPortal(
    /*#__PURE__*/
    // The content is portaled from inside `portalElement`: from outside, React dispatches
    // bubbling events to the ancestors twice. It is appended, as a `render` element's own
    // children replace a `children` prop.
    React.cloneElement(portalElement, undefined, portalProps.children, content), containerElement)) :
    /*#__PURE__*/
    // Only a host element that received the portal props is known to render the content as
    // its child, so the content stays outside anything else.
    (0, _jsxRuntime.jsxs)(React.Fragment, {
      children: [/*#__PURE__*/ReactDOM.createPortal(portalElement, containerElement), content]
    });
  }
  return {
    node: portalNode,
    // `id` and `render` props can override or remove the generated ID. Use the exact
    // rendered value so `aria-owns` never points at an ID absent from the DOM.
    nodeId: portalProps?.id,
    subtree: portalSubtree
  };
}

/**
 * Portals the floating element into a given container element — by default,
 * outside of the app root and into the body.
 * This is necessary to ensure the floating element can appear outside any
 * potential parent containers that cause clipping (such as `overflow: hidden`),
 * while retaining its location in the React tree.
 * @see https://floating-ui.com/docs/FloatingPortal
 * @internal
 */
const FloatingPortal = exports.FloatingPortal = /*#__PURE__*/React.forwardRef(function FloatingPortal(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    children,
    container,
    portalOwnerRole,
    ...elementProps
  } = componentProps;
  const {
    node: portalNode,
    nodeId: portalNodeId,
    subtree: portalSubtree
  } = useFloatingPortalNode({
    container,
    ref: forwardedRef,
    componentProps,
    elementProps,
    children
  });
  const beforeOutsideRef = React.useRef(null);
  const afterOutsideRef = React.useRef(null);
  const beforeInsideRef = React.useRef(null);
  const afterInsideRef = React.useRef(null);
  const [focusManagerState, setFocusManagerState] = React.useState(null);
  const focusInsideDisabledRef = React.useRef(false);
  const modal = focusManagerState?.modal;
  const open = focusManagerState?.open;
  const shouldRenderGuards = !!focusManagerState && !focusManagerState.modal && focusManagerState.open && !!portalNode;

  // https://codesandbox.io/s/tabbable-portal-f4tng?file=/src/TabbablePortal.tsx
  React.useEffect(() => {
    if (!portalNode || modal) {
      return undefined;
    }

    // Make sure elements inside the portal element are tabbable only when the
    // portal has already been focused, either by tabbing into a focus trap
    // element outside or using the mouse.
    function onFocus(event) {
      if (!portalNode || !(0, _tabbable.isOutsideEvent)(event)) {
        return;
      }
      if (event.type === 'focusin') {
        // Focus can also arrive without a related target, such as when a popup in a sibling
        // portal returns focus after its focused element was removed.
        if (focusInsideDisabledRef.current) {
          (0, _tabbable.enableFocusInside)(portalNode);
          focusInsideDisabledRef.current = false;
        }
      } else if (event.relatedTarget) {
        (0, _tabbable.disableFocusInside)(portalNode);
        focusInsideDisabledRef.current = true;
      }
    }

    // Listen to the event on the capture phase so they run before the focus
    // trap elements onFocus prop is called.
    return (0, _mergeCleanups.mergeCleanups)((0, _addEventListener.addEventListener)(portalNode, 'focusin', onFocus, true), (0, _addEventListener.addEventListener)(portalNode, 'focusout', onFocus, true));
  }, [portalNode, modal]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!portalNode || open !== true || !focusInsideDisabledRef.current) {
      return;
    }

    // Restore tabbability before the focus manager's queued focus-on-open step runs.
    (0, _tabbable.enableFocusInside)(portalNode);
    focusInsideDisabledRef.current = false;
  }, [open, portalNode]);
  const portalContextValue = React.useMemo(() => ({
    beforeOutsideRef,
    afterOutsideRef,
    beforeInsideRef,
    afterInsideRef,
    portalNode,
    setFocusManagerState
  }), [portalNode]);
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(PortalContext.Provider, {
    value: portalContextValue,
    children: [portalSubtree, shouldRenderGuards && /*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
      "data-type": "outside",
      ref: beforeOutsideRef,
      onFocus: event => {
        if ((0, _tabbable.isOutsideEvent)(event, portalNode)) {
          beforeInsideRef.current?.focus();
        } else {
          const domReference = focusManagerState.domReference;
          const prevTabbable = (0, _tabbable.getPreviousTabbable)(domReference);
          prevTabbable?.focus();
        }
      }
    }), shouldRenderGuards && /*#__PURE__*/(0, _jsxRuntime.jsx)("span", {
      role: portalOwnerRole,
      "aria-owns": portalNodeId,
      style: _constants.ownerVisuallyHidden
    }), shouldRenderGuards && /*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
      "data-type": "outside",
      ref: afterOutsideRef,
      onFocus: event => {
        if ((0, _tabbable.isOutsideEvent)(event, portalNode)) {
          afterInsideRef.current?.focus();
        } else {
          const domReference = focusManagerState.domReference;
          const nextTabbable = (0, _tabbable.getNextTabbable)(domReference);
          nextTabbable?.focus();
          if (focusManagerState.closeOnFocusOut) {
            focusManagerState.onOpenChange(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.focusOut, event.nativeEvent));
          }
        }
      }
    })]
  });
});
if (process.env.NODE_ENV !== "production") FloatingPortal.displayName = "FloatingPortal";