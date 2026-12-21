"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useAnchorPositioning = useAnchorPositioning;
Object.defineProperty(exports, "useFloatingRootStore", {
  enumerable: true,
  get: function () {
    return _useFloatingRootStore.useFloatingRootStore;
  }
});
var React = _interopRequireWildcard(require("react"));
var _utils = require("@floating-ui/utils");
var _owner = require("@base-ui/utils/owner");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useValueAsRef = require("@base-ui/utils/useValueAsRef");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _reactDom = require("@floating-ui/react-dom");
var _useFloating = require("../utils/popups/positioning/useFloating");
var _DirectionContext = require("./direction-context/DirectionContext");
var _arrow = require("../utils/popups/positioning/arrow");
var _hideMiddleware = require("../utils/popups/positioning/hideMiddleware");
var CommonPositionerCssVars = _interopRequireWildcard(require("../utils/popups/positioning/CommonPositionerCssVars"));
var _useFloatingRootStore = require("../utils/popups/floating-root/useFloatingRootStore");
const AVAILABLE_WIDTH_VAR = CommonPositionerCssVars.availableWidth;
const AVAILABLE_HEIGHT_VAR = CommonPositionerCssVars.availableHeight;
function getLogicalSide(sideParam, renderedSide, isRtl) {
  if ((sideParam === 'inline-start' || sideParam === 'inline-end') && (renderedSide === 'right' || renderedSide === 'left')) {
    return renderedSide === 'right' === isRtl ? 'inline-start' : 'inline-end';
  }
  return renderedSide;
}
function getPhysicalSide(side, isRtl) {
  if (side === 'inline-start') {
    return isRtl ? 'right' : 'left';
  }
  if (side === 'inline-end') {
    return isRtl ? 'left' : 'right';
  }
  return side;
}
function getOffsetData(state, sideParam, isRtl) {
  const {
    rects,
    placement
  } = state;
  const data = {
    side: getLogicalSide(sideParam, (0, _utils.getSide)(placement), isRtl),
    align: (0, _utils.getAlignment)(placement) || 'center',
    anchor: {
      width: rects.reference.width,
      height: rects.reference.height
    },
    positioner: {
      width: rects.floating.width,
      height: rects.floating.height
    }
  };
  return data;
}
/**
 * Provides standardized anchor positioning behavior for floating elements. Wraps Floating UI's
 * `useFloating` hook.
 */
function useAnchorPositioning(params) {
  const {
    // Public parameters
    anchor,
    positionMethod = 'absolute',
    side: sideParam = 'bottom',
    sideOffset = 0,
    align = 'center',
    alignOffset = 0,
    collisionBoundary = 'clipping-ancestors',
    collisionPadding: collisionPaddingParam = 5,
    sticky = false,
    arrowPadding = 5,
    disableAnchorTracking = false,
    inline: inlineMiddleware,
    // Private parameters
    keepMounted,
    interactionStore,
    mounted,
    collisionAvoidance,
    shift,
    adaptiveOrigin,
    lazyFlip
  } = params;
  const collisionAvoidanceSide = collisionAvoidance.side || 'flip';
  const collisionAvoidanceAlign = collisionAvoidance.align || 'flip';
  const collisionAvoidanceFallbackAxisSide = collisionAvoidance.fallbackAxisSide || 'end';
  const shiftCrossAxis = shift?.crossAxis;
  const shiftRootBoundary = shift?.rootBoundary;

  // A new function identity alone does not change the anchor. Track switches
  // between a getter, an element or ref, and the default anchor.
  const anchorDep = typeof anchor === 'function' ? true : anchor;
  const latest = (0, _useValueAsRef.useValueAsRef)({
    anchor,
    mounted,
    sideOffset,
    alignOffset
  });
  const direction = (0, _DirectionContext.useDirection)();
  const isRtl = direction === 'rtl';
  const [mountPlacement, setMountPlacement] = React.useState(null);
  if (!mounted && mountPlacement !== null) {
    setMountPlacement(null);
  }
  const lockAlign = lazyFlip === 'placement';
  const mountSide = mountPlacement ? (0, _utils.getSide)(mountPlacement) : null;
  const mountAlign = mountPlacement && lockAlign ? (0, _utils.getAlignment)(mountPlacement) || 'center' : null;
  const side = mountSide || getPhysicalSide(sideParam, isRtl);
  const placementAlign = mountAlign || align;
  const placement = placementAlign === 'center' ? side : `${side}-${placementAlign}`;
  const collisionPadding = (0, _utils.getPaddingObject)(0);
  const flipPadding = (0, _utils.getPaddingObject)(0);

  // Keep the requested padding for shift and size. Give flip one extra pixel on every
  // edge to let capped popups flip, and another on the opposite edge to favor the
  // requested side when the iOS keyboard centers the input in the viewport.
  function setPadding(edge, opposite) {
    const padding = typeof collisionPaddingParam === 'number' ? collisionPaddingParam : collisionPaddingParam[edge] || 0;
    collisionPadding[edge] = padding;
    flipPadding[edge] = padding + 1 + (sideParam === opposite ? 1 : 0);
  }
  setPadding('top', 'bottom');
  setPadding('right', 'left');
  setPadding('bottom', 'top');
  setPadding('left', 'right');
  const commonCollisionProps = {
    boundary: collisionBoundary === 'clipping-ancestors' ? 'clippingAncestors' : collisionBoundary,
    padding: collisionPadding
  };
  const arrowElementRef = React.useRef(null);

  // Keep these reactive if they're not functions
  const sideOffsetDep = typeof sideOffset !== 'function' ? sideOffset : 0;
  const alignOffsetDep = typeof alignOffset !== 'function' ? alignOffset : 0;
  const middleware = [];
  if (inlineMiddleware) {
    middleware.push(inlineMiddleware);
  }
  middleware.push((0, _reactDom.offset)(state => {
    let {
      sideOffset: mainAxis,
      alignOffset: crossAxis
    } = latest.current;
    if (typeof mainAxis === 'function' || typeof crossAxis === 'function') {
      const data = getOffsetData(state, sideParam, isRtl);
      mainAxis = (0, _utils.evaluate)(mainAxis, data);
      crossAxis = (0, _utils.evaluate)(crossAxis, data);
    }
    return {
      mainAxis,
      crossAxis,
      alignmentAxis: crossAxis
    };
  }, [sideOffsetDep, alignOffsetDep, isRtl, sideParam]));
  const shiftDisabled = collisionAvoidanceAlign === 'none' && collisionAvoidanceSide !== 'shift';
  const crossAxisShiftEnabled = !shiftDisabled && (sticky || shiftCrossAxis || collisionAvoidanceSide === 'shift');
  const flipOptions = {
    ...commonCollisionProps,
    padding: flipPadding,
    mainAxis: !shiftCrossAxis && collisionAvoidanceSide === 'flip',
    crossAxis: collisionAvoidanceAlign === 'flip' ? 'alignment' : false,
    fallbackAxisSideDirection: collisionAvoidanceFallbackAxisSide
  };
  const flipMiddleware = collisionAvoidanceSide === 'none' ? null : (0, _reactDom.flip)(
  // Once size() has run in this pass (it may have raised the cap), accept its new cap.
  ({
    middlewareData
  }) => middlewareData.size ? {
    ...flipOptions,
    padding: collisionPadding
  } : flipOptions, [flipOptions]);
  const shiftMiddleware = shiftDisabled ? null : (0, _reactDom.shift)({
    ...commonCollisionProps,
    // Use the Layout Viewport to avoid shifting around when pinch-zooming.
    rootBoundary: shiftRootBoundary,
    mainAxis: collisionAvoidanceAlign !== 'none',
    crossAxis: crossAxisShiftEnabled,
    limiter: sticky || shiftCrossAxis ? undefined : (0, _reactDom.limitShift)(limitData => {
      if (!arrowElementRef.current) {
        return {};
      }
      const {
        width,
        height
      } = arrowElementRef.current.getBoundingClientRect();
      const sideAxis = (0, _utils.getSideAxis)(limitData.placement);
      const arrowSize = sideAxis === 'y' ? width : height;
      const offsetAmount = sideAxis === 'y' ? collisionPadding.left + collisionPadding.right : collisionPadding.top + collisionPadding.bottom;
      return {
        offset: arrowSize / 2 + offsetAmount / 2
      };
    })
  }, [commonCollisionProps, sticky, shiftCrossAxis, shiftRootBoundary, collisionPadding, collisionAvoidanceAlign]);

  // https://floating-ui.com/docs/flip#combining-with-shift
  // Keyed on the alignment actually being requested, not the raw prop: a locked alignment can
  // differ from `align`, and the ordering has to match the placement that is asked for.
  if (collisionAvoidanceSide === 'shift' || collisionAvoidanceAlign === 'shift' || placementAlign === 'center') {
    middleware.push(shiftMiddleware, flipMiddleware);
  } else {
    middleware.push(flipMiddleware, shiftMiddleware);
  }
  middleware.push((0, _reactDom.size)({
    ...commonCollisionProps,
    apply({
      elements: {
        floating
      },
      availableWidth,
      availableHeight,
      rects
    }) {
      if (!latest.current.mounted) {
        return;
      }
      const floatingStyle = floating.style;
      floatingStyle.setProperty(AVAILABLE_WIDTH_VAR, `${availableWidth}px`);
      floatingStyle.setProperty(AVAILABLE_HEIGHT_VAR, `${availableHeight}px`);

      // Snap anchor dimensions to device pixels to ensure the popup's visual width matches the anchor's one.
      const dpr = (0, _owner.ownerWindow)(floating).devicePixelRatio || 1;
      const {
        x,
        y,
        width,
        height
      } = rects.reference;
      const anchorWidth = (Math.round((x + width) * dpr) - Math.round(x * dpr)) / dpr;
      const anchorHeight = (Math.round((y + height) * dpr) - Math.round(y * dpr)) / dpr;
      floatingStyle.setProperty(CommonPositionerCssVars.anchorWidth, `${anchorWidth}px`);
      floatingStyle.setProperty(CommonPositionerCssVars.anchorHeight, `${anchorHeight}px`);
    }
  }), (0, _arrow.arrow)(arrowElementRef, arrowPadding), {
    name: 'transformOrigin',
    fn(state) {
      const {
        elements: {
          floating
        },
        middlewareData,
        placement: renderedPlacement,
        platform,
        rects,
        y
      } = state;
      const renderedSide = (0, _utils.getSide)(renderedPlacement);
      const renderedAlign = (0, _utils.getAlignment)(renderedPlacement);
      const crossAxis = (0, _utils.getAlignmentAxis)(renderedPlacement);
      const isVertical = crossAxis === 'x';
      const arrowEl = arrowElementRef.current;
      const sideOffsetValue = typeof sideOffset === 'function' ? sideOffset(getOffsetData(state, sideParam, isRtl)) : sideOffset;

      // An aligned arrowless popup grows from its aligned edge, until a shift (beyond subpixel)
      // breaks its alignment with the anchor. Otherwise it grows from the arrow position.
      let crossOrigin;
      if (!arrowEl && renderedAlign && Math.abs(middlewareData.shift?.[crossAxis] || 0) <= 1) {
        // The platform direction, not `isRtl`: it must match what Floating UI placed with.
        crossOrigin = renderedAlign === 'start' === (isVertical && platform.isRTL?.(floating) === true) ? '100%' : '0%';
      } else {
        const arrowOffset = middlewareData.arrow?.[crossAxis] || 0;
        const arrowSize = arrowEl?.[isVertical ? 'clientWidth' : 'clientHeight'] || 0;
        crossOrigin = `${arrowOffset + arrowSize / 2}px`;
      }

      // Side axis: the anchor-facing edge, or the anchor's center when the popup overlaps it.
      let sideOrigin = renderedSide === 'top' || renderedSide === 'left' ? `calc(100% + ${sideOffsetValue}px)` : `${-sideOffsetValue}px`;
      if (crossAxisShiftEnabled && isVertical && Math.abs(middlewareData.shift?.y || 0) > sideOffsetValue) {
        sideOrigin = `${rects.reference.y + rects.reference.height / 2 - y}px`;
      }
      floating.style.setProperty(CommonPositionerCssVars.transformOrigin, isVertical ? `${crossOrigin} ${sideOrigin}` : `${sideOrigin} ${crossOrigin}`);
      return {};
    }
  }, _hideMiddleware.hide, adaptiveOrigin);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    // Ensure positioning doesn't run initially for `keepMounted` elements that
    // aren't initially open.
    if (!mounted) {
      interactionStore.clearPositioning();
    }
  }, [mounted, interactionStore]);
  const autoUpdateOptions = React.useMemo(() => ({
    ancestorScroll: !disableAnchorTracking,
    elementResize: !disableAnchorTracking && typeof ResizeObserver !== 'undefined',
    layoutShift: !disableAnchorTracking && typeof IntersectionObserver !== 'undefined'
  }), [disableAnchorTracking]);
  const {
    refs,
    elements,
    x,
    y,
    middlewareData,
    update,
    placement: renderedPlacement,
    context,
    isPositioned,
    floatingStyles: originalFloatingStyles
  } = (0, _useFloating.useBaseUIFloating)({
    rootStore: interactionStore,
    open: keepMounted ? mounted : undefined,
    placement,
    middleware,
    strategy: positionMethod,
    whileElementsMounted: keepMounted ? undefined : (...args) => (0, _reactDom.autoUpdate)(...args, autoUpdateOptions)
  });

  // An arrow that mounts or unmounts after the popup is positioned doesn't resize the positioner, so
  // reposition explicitly. Deferred so an anchor that changed in the same commit is registered first.
  // `update` closes over the middleware, so queue the latest one: a stale one resolving last would
  // apply outdated options such as `arrowPadding`.
  const refresh = (0, _useStableCallback.useStableCallback)(update);
  const arrowRef = (0, _useStableCallback.useStableCallback)(element => {
    arrowElementRef.current = element;
    if (isPositioned) {
      queueMicrotask(refresh);
    }
  });
  const adaptiveStyles = middlewareData.adaptiveOrigin;

  // Default to `fixed` when not positioned to prevent `autoFocus` scroll jumps.
  // This ensures the popup is inside the viewport initially before it gets positioned.
  const resolvedPosition = isPositioned ? positionMethod : 'fixed';
  const floatingStyles = React.useMemo(() => {
    let base;
    if (!isPositioned) {
      // Until a position for the current open is computed, ignore any coordinates retained from a
      // previous open (or from a pass that measured the hidden popup as 0x0). Rendering the
      // full-size popup at such stale coordinates can overflow the layout viewport, which makes
      // mobile Chrome zoom the page out and reflow everything the popup is anchored to.
      base = {
        position: resolvedPosition,
        top: 0,
        left: 0
      };
    } else if (adaptiveOrigin) {
      base = {
        position: resolvedPosition,
        ...(adaptiveStyles ?? {
          left: x,
          top: y
        })
      };
    } else {
      base = {
        ...originalFloatingStyles,
        position: resolvedPosition
      };
    }

    // Seed the available size vars so consumer `max-height: min(x, var(--available-height))` rules
    // resolve to a valid length on the first positioning pass, before `size()` writes the real
    // values. Without a fallback the unresolved `var()` invalidates the whole declaration, so the
    // popup is measured unconstrained while `flip()` picks its side, against the full content
    // height rather than the capped one. Seeded unconditionally (not only while `!isPositioned`):
    // the keys must stay present with a constant value so React's per-property style diff never
    // rewrites them after mount, preserving the px values `size()` sets imperatively. Moving them
    // into the `!isPositioned` branch makes React remove them once positioned, wiping `size()`'s
    // values and leaving the popup unconstrained.
    base[AVAILABLE_WIDTH_VAR] = '100vw';
    base[AVAILABLE_HEIGHT_VAR] = '100vh';
    if (!isPositioned) {
      base.opacity = 0;
    }
    return base;
  }, [adaptiveOrigin, resolvedPosition, adaptiveStyles, x, y, originalFloatingStyles, isPositioned]);
  const registeredPositionReferenceRef = React.useRef(null);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!mounted) {
      return;
    }
    const anchorValue = latest.current.anchor;
    const resolvedAnchor = typeof anchorValue === 'function' ? anchorValue() : anchorValue;
    const finalAnchor = (isRef(resolvedAnchor) ? resolvedAnchor.current : resolvedAnchor) || null;
    if (finalAnchor !== registeredPositionReferenceRef.current) {
      refs.setPositionReference(finalAnchor);
      registeredPositionReferenceRef.current = finalAnchor;
    }
  }, [mounted, refs, anchorDep, latest]);
  React.useEffect(() => {
    if (!mounted) {
      return;
    }
    const anchorValue = latest.current.anchor;

    // Refs from parent components are set after useLayoutEffect runs and are available in useEffect.
    // Therefore, if the anchor is a ref, we need to update the position reference in useEffect.
    if (typeof anchorValue === 'function') {
      return;
    }
    if (isRef(anchorValue) && anchorValue.current !== registeredPositionReferenceRef.current) {
      refs.setPositionReference(anchorValue.current);
      registeredPositionReferenceRef.current = anchorValue.current;
    }
  }, [mounted, refs, anchorDep, latest]);
  React.useEffect(() => {
    if (keepMounted && mounted && elements.reference && elements.floating) {
      return (0, _reactDom.autoUpdate)(elements.reference, elements.floating, update, autoUpdateOptions);
    }
    return undefined;
  }, [keepMounted, mounted, elements, update, autoUpdateOptions]);
  const renderedSide = (0, _utils.getSide)(renderedPlacement);
  const logicalRenderedSide = getLogicalSide(sideParam, renderedSide, isRtl);
  const renderedAlign = (0, _utils.getAlignment)(renderedPlacement) || 'center';
  const anchorHidden = Boolean(middlewareData.hide?.referenceHidden);

  // Locks the flipped side, and the alignment too when the consumer opts in, while filtering
  // resizes the popup.
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (lazyFlip && mounted && isPositioned && (renderedSide !== side || lockAlign && renderedAlign !== placementAlign)) {
      setMountPlacement(renderedPlacement);
    }
  }, [lazyFlip, lockAlign, mounted, isPositioned, renderedPlacement, renderedSide, renderedAlign, side, placementAlign]);
  const arrowStyles = React.useMemo(() => ({
    position: 'absolute',
    top: middlewareData.arrow?.y,
    left: middlewareData.arrow?.x
  }), [middlewareData.arrow]);
  const arrowUncentered = middlewareData.arrow?.centerOffset !== 0;
  return React.useMemo(() => ({
    positionerStyles: floatingStyles,
    arrowStyles,
    arrowRef,
    arrowUncentered,
    side: logicalRenderedSide,
    align: renderedAlign,
    physicalSide: renderedSide,
    anchorHidden,
    refs,
    context,
    isPositioned,
    update
  }), [floatingStyles, arrowStyles, arrowRef, arrowUncentered, logicalRenderedSide, renderedAlign, renderedSide, anchorHidden, refs, context, isPositioned, update]);
}
function isRef(param) {
  return param != null && 'current' in param;
}