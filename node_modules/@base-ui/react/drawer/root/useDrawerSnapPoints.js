"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.closestSnapPointIndex = closestSnapPointIndex;
exports.getSnapPointSwipeMovement = getSnapPointSwipeMovement;
exports.useDrawerSnapPoints = useDrawerSnapPoints;
var React = _interopRequireWildcard(require("react"));
var _dom = require("@floating-ui/utils/dom");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _owner = require("@base-ui/utils/owner");
var _clamp = require("@base-ui/utils/clamp");
var _DialogRootContext = require("../../dialog/root/DialogRootContext");
var _DrawerRootContext = require("./DrawerRootContext");
/**
 * Resolves the vertical swipe movement for a snap point, applying square-root damping once the drag
 * overshoots the fully-open edge (`nextOffset < 0`) so the popup resists travelling past it.
 */
function getSnapPointSwipeMovement(baseOffset, movementValue) {
  const nextOffset = baseOffset + movementValue;
  if (nextOffset >= 0) {
    return movementValue;
  }
  return -Math.sqrt(-nextOffset) - baseOffset;
}

/**
 * Resolves a snap point to a height clamped to the popup and viewport, or `null` if it is invalid.
 */
function resolveSnapPointHeight(snapPoint, viewportHeight, rootFontSize, popupHeight) {
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) {
    return null;
  }
  let value;
  let scale = 1;
  if (typeof snapPoint === 'number') {
    value = snapPoint;
    if (snapPoint <= 1) {
      scale = viewportHeight;
    }
  } else {
    const trimmed = snapPoint.trim();
    if (trimmed.endsWith('rem')) {
      scale = rootFontSize;
    } else if (!trimmed.endsWith('px')) {
      return null;
    }
    value = Number.parseFloat(trimmed);
  }
  if (!Number.isFinite(value)) {
    return null;
  }
  return (0, _clamp.clamp)(value * scale, 0, Math.min(popupHeight, viewportHeight));
}

/**
 * Returns the index of the value closest to `target`, or `-1` if `values` is empty.
 */
function closestSnapPointIndex(values, target) {
  let closestIndex = -1;
  let closestDistance = Infinity;
  for (let index = 0; index < values.length; index += 1) {
    const distance = Math.abs(values[index] - target);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  }
  return closestIndex;
}
function useDrawerSnapPoints() {
  const store = (0, _DialogRootContext.useDialogRootContext)();
  const {
    snapPoints,
    activeSnapPoint,
    setActiveSnapPoint,
    popupHeight
  } = (0, _DrawerRootContext.useDrawerRootContext)();
  const viewportElement = store.useState('viewportElement');
  const [viewportHeight, setViewportHeight] = React.useState(0);
  const [rootFontSize, setRootFontSize] = React.useState(16);
  const measureViewportHeight = (0, _useStableCallback.useStableCallback)(() => {
    const doc = (0, _owner.ownerDocument)(viewportElement);
    const html = doc.documentElement;
    setViewportHeight(viewportElement ? viewportElement.offsetHeight : html.clientHeight);
    const fontSize = parseFloat((0, _dom.getComputedStyle)(html).fontSize);
    if (Number.isFinite(fontSize)) {
      setRootFontSize(fontSize);
    }
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    measureViewportHeight();
    if (!viewportElement || typeof ResizeObserver !== 'function') {
      return undefined;
    }
    const resizeObserver = new ResizeObserver(measureViewportHeight);
    resizeObserver.observe(viewportElement);
    return () => {
      resizeObserver.disconnect();
    };
  }, [measureViewportHeight, viewportElement]);
  const resolvedSnapPoints = React.useMemo(() => {
    if (!snapPoints || viewportHeight <= 0 || popupHeight <= 0) {
      return [];
    }

    // Work backwards so the last snap point wins when heights are within a pixel.
    return snapPoints.reduceRight((points, value) => {
      const height = resolveSnapPointHeight(value, viewportHeight, rootFontSize, popupHeight);
      if (height !== null && !points.some(point => Math.abs(point.height - height) <= 1)) {
        points.push({
          value,
          height,
          offset: popupHeight - height
        });
      }
      return points;
    }, []).reverse();
  }, [popupHeight, rootFontSize, snapPoints, viewportHeight]);
  const resolvedActiveSnapPoint = React.useMemo(() => {
    if (activeSnapPoint === null) {
      return undefined;
    }
    const exactMatch = resolvedSnapPoints.find(point => Object.is(point.value, activeSnapPoint));
    if (exactMatch) {
      return exactMatch;
    }
    const height = resolveSnapPointHeight(activeSnapPoint, viewportHeight, rootFontSize, popupHeight);
    if (height === null) {
      return undefined;
    }
    return resolvedSnapPoints[closestSnapPointIndex(resolvedSnapPoints.map(point => point.height), height)];
  }, [activeSnapPoint, popupHeight, resolvedSnapPoints, rootFontSize, viewportHeight]);
  return {
    snapPoints,
    activeSnapPoint,
    setActiveSnapPoint,
    popupHeight,
    resolvedSnapPoints,
    activeSnapPointOffset: resolvedActiveSnapPoint?.offset ?? null
  };
}