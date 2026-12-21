'use client';

import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { isNode } from '@floating-ui/utils/dom';
import { addEventListener } from '@base-ui/utils/addEventListener';
import { mergeCleanups } from '@base-ui/utils/mergeCleanups';
import { useId } from '@base-ui/utils/useId';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { FocusGuard } from "../focus/FocusGuard.mjs";
import { enableFocusInside, disableFocusInside, getPreviousTabbable, getNextTabbable, isOutsideEvent } from "../focus/tabbable.mjs";
import { createChangeEventDetails } from "../../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../../internals/reasons.mjs";
import { createAttribute } from "../createAttribute.mjs";
import { useRenderElement } from "../../../internals/useRenderElement.mjs";
import { ownerVisuallyHidden } from "../../../internals/constants.mjs";
import { createFlushBeforePaint } from "../../../internals/createFlushBeforePaint.mjs";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const PortalContext = /*#__PURE__*/React.createContext(null);
if (process.env.NODE_ENV !== "production") PortalContext.displayName = "PortalContext";
export const usePortalContext = () => React.useContext(PortalContext);
const attr = createAttribute('portal');
// A separate queue: a shared batch could run an animation completion that removes the container
// before this read commits.
const flushContainerUpdates = createFlushBeforePaint();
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
export function useFloatingPortalNode(props) {
  const {
    ref,
    container: containerProp,
    componentProps,
    elementProps,
    children
  } = props;
  const uniqueId = useId();
  const portalContext = usePortalContext();
  const parentPortalNode = portalContext?.portalNode;
  const [containerElement, setContainerElement] = React.useState(null);
  const [portalNode, setPortalNode] = React.useState(null);
  const setPortalNodeRef = useStableCallback(node => {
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
  useIsoLayoutEffect(() => {
    const resolve = pendingResolveRef.current;
    if (resolve) {
      pendingResolveRef.current = null;
      // The retry committed, so refs are attached. Resolve after cascading layout updates.
      flushContainerUpdates(resolve);
    }
  }, [containerCheck]);
  useIsoLayoutEffect(() => {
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
      const resolvedContainer = (containerProp && (isNode(containerProp) ? containerProp : containerProp.current)) ?? parentPortalNode ?? document.body;
      if (containerRef.current !== resolvedContainer) {
        containerRef.current = resolvedContainer;
        setPortalNode(null);
        setContainerElement(resolvedContainer);
      }
    }
    if (containerProp && !isNode(containerProp) && !containerProp.current) {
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
  const portalElement = useRenderElement('div', componentProps, {
    ref: [ref, setPortalNodeRef],
    props: [{
      id: uniqueId,
      [attr]: ''
    }, elementProps]
  });
  const portalProps = /*#__PURE__*/React.isValidElement(portalElement) ? portalElement.props : null;
  const content = /*#__PURE__*/_jsx(PortalContent, {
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
    _jsxs(React.Fragment, {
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
export const FloatingPortal = /*#__PURE__*/React.forwardRef(function FloatingPortal(componentProps, forwardedRef) {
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
      if (!portalNode || !isOutsideEvent(event)) {
        return;
      }
      if (event.type === 'focusin') {
        // Focus can also arrive without a related target, such as when a popup in a sibling
        // portal returns focus after its focused element was removed.
        if (focusInsideDisabledRef.current) {
          enableFocusInside(portalNode);
          focusInsideDisabledRef.current = false;
        }
      } else if (event.relatedTarget) {
        disableFocusInside(portalNode);
        focusInsideDisabledRef.current = true;
      }
    }

    // Listen to the event on the capture phase so they run before the focus
    // trap elements onFocus prop is called.
    return mergeCleanups(addEventListener(portalNode, 'focusin', onFocus, true), addEventListener(portalNode, 'focusout', onFocus, true));
  }, [portalNode, modal]);
  useIsoLayoutEffect(() => {
    if (!portalNode || open !== true || !focusInsideDisabledRef.current) {
      return;
    }

    // Restore tabbability before the focus manager's queued focus-on-open step runs.
    enableFocusInside(portalNode);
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
  return /*#__PURE__*/_jsxs(PortalContext.Provider, {
    value: portalContextValue,
    children: [portalSubtree, shouldRenderGuards && /*#__PURE__*/_jsx(FocusGuard, {
      "data-type": "outside",
      ref: beforeOutsideRef,
      onFocus: event => {
        if (isOutsideEvent(event, portalNode)) {
          beforeInsideRef.current?.focus();
        } else {
          const domReference = focusManagerState.domReference;
          const prevTabbable = getPreviousTabbable(domReference);
          prevTabbable?.focus();
        }
      }
    }), shouldRenderGuards && /*#__PURE__*/_jsx("span", {
      role: portalOwnerRole,
      "aria-owns": portalNodeId,
      style: ownerVisuallyHidden
    }), shouldRenderGuards && /*#__PURE__*/_jsx(FocusGuard, {
      "data-type": "outside",
      ref: afterOutsideRef,
      onFocus: event => {
        if (isOutsideEvent(event, portalNode)) {
          afterInsideRef.current?.focus();
        } else {
          const domReference = focusManagerState.domReference;
          const nextTabbable = getNextTabbable(domReference);
          nextTabbable?.focus();
          if (focusManagerState.closeOnFocusOut) {
            focusManagerState.onOpenChange(false, createChangeEventDetails(REASONS.focusOut, event.nativeEvent));
          }
        }
      }
    })]
  });
});
if (process.env.NODE_ENV !== "production") FloatingPortal.displayName = "FloatingPortal";