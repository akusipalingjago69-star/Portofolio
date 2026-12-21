"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.AXIS_SWIPE_IGNORE_SELECTORS = void 0;
exports.applyDirectionalDamping = applyDirectionalDamping;
exports.getDismissDirection = getDismissDirection;
exports.getDisplacement = getDisplacement;
exports.shouldCancelReverseSwipe = shouldCancelReverseSwipe;
exports.updateSwipeCancelBaseline = updateSwipeCancelBaseline;
exports.useSwipeDismiss = useSwipeDismiss;
var React = _interopRequireWildcard(require("react"));
var _clamp = require("@base-ui/utils/clamp");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _owner = require("@base-ui/utils/owner");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _scrollable = require("./scrollable");
var _scrollEdges = require("./scrollEdges");
var _getElementAtPoint = require("./getElementAtPoint");
var _getElementTransform = require("./getElementTransform");
var _constants = require("../internals/constants");
const DEFAULT_SWIPE_THRESHOLD = 40;
const REVERSE_CANCEL_THRESHOLD = 10;
const MIN_VELOCITY_DURATION_MS = 50;
// Under one frame at 240 Hz, so it only damps near-simultaneous samples.
const MIN_RELEASE_VELOCITY_DURATION_MS = 4;
const MAX_RELEASE_VELOCITY_AGE_MS = 80;
const MIN_VELOCITY_SAMPLE_DISTANCE = 1;
const DEFAULT_IGNORE_SELECTOR = 'button,a,input,select,textarea,label,[role="button"]';
const AXIS_LOCK_SLOP = 6;
const AXIS_LOCK_BIAS = 2;
const AXIS_SWIPE_IGNORE_SELECTORS = exports.AXIS_SWIPE_IGNORE_SELECTORS = {
  horizontal: `[${_constants.BASE_UI_SWIPE_IGNORE_ATTRIBUTE}="x"]`,
  vertical: `[${_constants.BASE_UI_SWIPE_IGNORE_ATTRIBUTE}="y"]`
};

// Which axis won a touch that started over a cross-axis gesture target.

/**
 * Per-gesture record of whether the swipe or native scrolling owns a touch. A press over a scroll
 * container waits for its scroll edge, and a press over a cross-axis gesture target waits until the
 * swipe axis wins.
 */

function getDisplacement(direction, deltaX, deltaY) {
  switch (direction) {
    case 'up':
      return -deltaY;
    case 'down':
      return deltaY;
    case 'left':
      return -deltaX;
    case 'right':
      return deltaX;
    default:
      return 0;
  }
}
function applyDirectionalDamping(deltaX, deltaY, directions) {
  const dampAxis = (delta, negative, positive) => delta < 0 && !directions.includes(negative) || delta > 0 && !directions.includes(positive) ? Math.sign(delta) * Math.abs(delta) ** 0.5 : delta;
  return {
    x: dampAxis(deltaX, 'left', 'right'),
    y: dampAxis(deltaY, 'up', 'down')
  };
}
function updateSwipeCancelBaseline(baseline, position, movement) {
  const clampAxis = (pos, base, move) => move < 0 && pos > base || move > 0 && pos < base ? pos : base;
  return {
    x: clampAxis(position.x, baseline.x, movement.x),
    y: clampAxis(position.y, baseline.y, movement.y)
  };
}
function shouldCancelReverseSwipe(directions, maxDisplacement, currentDisplacement) {
  return !(directions.includes('left') && directions.includes('right')) && !(directions.includes('up') && directions.includes('down')) && maxDisplacement - currentDisplacement >= REVERSE_CANCEL_THRESHOLD;
}
function getDismissDirection(directions, deltaX, deltaY, threshold) {
  return directions.find(direction => getDisplacement(direction, deltaX, deltaY) > threshold);
}
function getValidTimeStamp(timeStamp) {
  return Number.isFinite(timeStamp) && timeStamp > 0 ? timeStamp : null;
}
function getDragTransform(dragOffset, scale) {
  return `translate3d(${dragOffset.x}px,${dragOffset.y}px,0) scale(${scale})`;
}
function safelyChangePointerCapture(element, pointerId, method) {
  const pointerCaptureMethod = element[method];
  if (typeof pointerCaptureMethod !== 'function') {
    return;
  }
  try {
    pointerCaptureMethod.call(element, pointerId);
  } catch (error) {
    if (error && typeof error === 'object' && 'name' in error && error.name === 'NotFoundError') {
      return;
    }
    throw error;
  }
}
function useSwipeDismiss(options) {
  const {
    enabled,
    directions,
    elementRef,
    movementCssVars,
    canStart,
    ignoreSelectorWhenTouch = true,
    ignoreScrollableAncestors = false,
    swipeThreshold: swipeThresholdProp,
    onDismiss,
    onProgress,
    onCancel,
    onSwipeStart,
    onRelease,
    onSwipingChange,
    trackDrag = true,
    scrollEdgeDirections = directions
  } = options;
  const primaryDirection = directions.length === 1 ? directions[0] : undefined;
  const swipeThresholdDefault = Math.max(0, typeof swipeThresholdProp === 'number' ? swipeThresholdProp : DEFAULT_SWIPE_THRESHOLD);
  const hasHorizontal = directions.includes('left') || directions.includes('right');
  const hasVertical = directions.includes('up') || directions.includes('down');

  // Consumers only pass directions on a single axis.
  const scrollAxis = hasHorizontal ? 'horizontal' : 'vertical';
  const [isSwiping, setIsSwiping] = React.useState(false);
  const [dragDismissed, setDragDismissed] = React.useState(false);
  const dragStartPosRef = React.useRef({
    x: 0,
    y: 0
  });
  const dragOffsetRef = React.useRef({
    x: 0,
    y: 0
  });
  const lastMovePosRef = React.useRef(null);
  const initialTransformRef = React.useRef({
    x: 0,
    y: 0,
    scale: 1
  });
  const intendedSwipeDirectionRef = React.useRef(undefined);
  const maxSwipeDisplacementRef = React.useRef(0);
  const cancelledSwipeRef = React.useRef(false);
  const swipeCancelBaselineRef = React.useRef({
    x: 0,
    y: 0
  });
  const isFirstPointerMoveRef = React.useRef(false);
  // Non-null while a press is waiting to activate the swipe on a later move.
  const pendingSwipeStartPosRef = React.useRef(null);
  const pendingSwipeStartTimeRef = React.useRef(null);
  const touchGestureRef = React.useRef(null);
  const sawPrimaryButtonsOnMoveRef = React.useRef(false);
  const elementSizeRef = React.useRef({
    width: 0,
    height: 0
  });
  const swipeProgressRef = React.useRef(0);
  const swipeThresholdRef = React.useRef(swipeThresholdDefault);
  const swipeThresholdFunctionRef = React.useRef(null);
  const swipeStartTimeRef = React.useRef(null);
  const lastDragSampleRef = React.useRef(null);
  const hasStationarySampleRef = React.useRef(false);
  const lastDragVelocityRef = React.useRef({
    x: 0,
    y: 0
  });
  const lastProgressDetailsRef = React.useRef(null);
  const isSwipingRef = React.useRef(false);
  const dragStyleSnapshotRef = React.useRef(null);
  const setSwiping = (0, _useStableCallback.useStableCallback)(nextSwiping => {
    if (isSwipingRef.current === nextSwiping) {
      return;
    }
    isSwipingRef.current = nextSwiping;
    setIsSwiping(nextSwiping);
    onSwipingChange?.(nextSwiping);
  });
  function resolveSwipeThreshold(direction) {
    if (!direction) {
      return;
    }
    const element = elementRef.current;
    const thresholdFunction = swipeThresholdFunctionRef.current;
    if (!element || !thresholdFunction) {
      return;
    }
    const value = thresholdFunction({
      element,
      direction
    });
    swipeThresholdRef.current = Math.max(0, value);
  }
  const updateSwipeProgress = (0, _useStableCallback.useStableCallback)((progress, details) => {
    const nextProgress = Number.isFinite(progress) ? (0, _clamp.clamp)(progress, 0, 1) : 0;
    const progressChanged = nextProgress !== swipeProgressRef.current;
    let detailsChanged = false;
    if (details) {
      const lastDetails = lastProgressDetailsRef.current;
      detailsChanged = !lastDetails || lastDetails.deltaX !== details.deltaX || lastDetails.deltaY !== details.deltaY || lastDetails.direction !== details.direction;
    }
    if (!progressChanged && !detailsChanged) {
      return;
    }
    swipeProgressRef.current = nextProgress;
    if (details) {
      lastProgressDetailsRef.current = details;
    } else if (progressChanged) {
      lastProgressDetailsRef.current = null;
    }
    onProgress?.(nextProgress, details);
  });
  const syncDragStyles = (0, _useStableCallback.useStableCallback)(swiping => {
    const element = elementRef.current;
    if (!trackDrag || !element) {
      if (!swiping) {
        dragStyleSnapshotRef.current = null;
      }
      return;
    }
    const style = element.style;
    const dragStyleSnapshot = dragStyleSnapshotRef.current;
    if (swiping) {
      if (!dragStyleSnapshot) {
        dragStyleSnapshotRef.current = [style.transition, style.transform];
      }
      style.transition = 'none';
    } else if (dragStyleSnapshot) {
      [style.transition, style.transform] = dragStyleSnapshot;
      dragStyleSnapshotRef.current = null;
    }
    const dragOffset = dragOffsetRef.current;
    const initialTransform = initialTransformRef.current;
    const deltaX = dragOffset.x - initialTransform.x;
    const deltaY = dragOffset.y - initialTransform.y;
    if (swiping) {
      style.transform = getDragTransform(dragOffset, initialTransform.scale);
    }
    style.setProperty(movementCssVars.x, `${deltaX}px`);
    style.setProperty(movementCssVars.y, `${deltaY}px`);
  });
  function recordDragSample(offset, timeStamp) {
    if (timeStamp === null) {
      return;
    }
    const lastSample = lastDragSampleRef.current;
    if (lastSample && timeStamp > lastSample.time) {
      // Some Android devices emit one effectively stationary move immediately before release.
      // Keep the last moving sample and its timestamp. Repeated stationary moves still clear
      // the velocity, and a release after a hold still expires the last moving sample.
      const stationary = Math.abs(offset.x - lastSample.x) < MIN_VELOCITY_SAMPLE_DISTANCE && Math.abs(offset.y - lastSample.y) < MIN_VELOCITY_SAMPLE_DISTANCE;
      const skipSample = stationary && !hasStationarySampleRef.current;
      hasStationarySampleRef.current = stationary;
      if (skipSample) {
        return;
      }
      const durationMs = Math.max(timeStamp - lastSample.time, MIN_RELEASE_VELOCITY_DURATION_MS);
      lastDragVelocityRef.current = {
        x: (offset.x - lastSample.x) / durationMs,
        y: (offset.y - lastSample.y) / durationMs
      };
    }
    lastDragSampleRef.current = {
      x: offset.x,
      y: offset.y,
      time: timeStamp
    };
  }
  const reset = React.useCallback(() => {
    setSwiping(false);
    setDragDismissed(false);
    updateSwipeProgress(0);
    swipeThresholdRef.current = swipeThresholdDefault;
    swipeThresholdFunctionRef.current = null;
    dragStartPosRef.current = {
      x: 0,
      y: 0
    };
    dragOffsetRef.current = {
      x: 0,
      y: 0
    };
    initialTransformRef.current = {
      x: 0,
      y: 0,
      scale: 1
    };
    intendedSwipeDirectionRef.current = undefined;
    maxSwipeDisplacementRef.current = 0;
    cancelledSwipeRef.current = false;
    swipeCancelBaselineRef.current = {
      x: 0,
      y: 0
    };
    isFirstPointerMoveRef.current = false;
    lastMovePosRef.current = null;
    pendingSwipeStartPosRef.current = null;
    touchGestureRef.current = null;
    sawPrimaryButtonsOnMoveRef.current = false;
    elementSizeRef.current = {
      width: 0,
      height: 0
    };
    swipeStartTimeRef.current = null;
    lastDragSampleRef.current = null;
    hasStationarySampleRef.current = false;
    lastDragVelocityRef.current = {
      x: 0,
      y: 0
    };
    lastProgressDetailsRef.current = null;
    syncDragStyles(false);
  }, [setSwiping, swipeThresholdDefault, syncDragStyles, updateSwipeProgress]);
  function getPrimaryPointerPosition(event) {
    if ('touches' in event) {
      const touch = event.touches[0];
      return touch ? {
        x: touch.clientX,
        y: touch.clientY
      } : null;
    }
    return {
      x: event.clientX,
      y: event.clientY
    };
  }
  function isTouchLikeEvent(event) {
    return 'touches' in event || event.pointerType === 'touch';
  }
  function isAllowedToStart(position, event) {
    return !canStart || canStart(position, {
      nativeEvent: event.nativeEvent,
      direction: primaryDirection
    });
  }
  function getTargetAtPoint(position, nativeEvent) {
    const root = elementRef.current?.getRootNode();
    const elementAtPoint = (0, _getElementAtPoint.getElementAtPoint)(root, position.x, position.y);
    const target = elementAtPoint ?? (0, _shadowDom.getTarget)(nativeEvent);
    return target;
  }
  function startSwipeAtPosition(event, position) {
    const touchLike = isTouchLikeEvent(event);
    const target = getTargetAtPoint(position, event.nativeEvent);
    const isInteractiveElement = (0, _shadowDom.closest)(target, DEFAULT_IGNORE_SELECTOR);
    if (isInteractiveElement && (!touchLike || ignoreSelectorWhenTouch)) {
      return false;
    }
    const element = elementRef.current;
    // Touch gestures over scroll containers are arbitrated by `touchGestureRef` instead.
    if (ignoreScrollableAncestors && !touchLike && element && target && (0, _scrollable.findScrollableAncestor)(target, element, scrollAxis) != null) {
      return false;
    }
    cancelledSwipeRef.current = false;
    intendedSwipeDirectionRef.current = undefined;
    maxSwipeDisplacementRef.current = 0;
    dragStartPosRef.current = position;
    swipeStartTimeRef.current = getValidTimeStamp(event.timeStamp);
    lastDragSampleRef.current = null;
    hasStationarySampleRef.current = false;
    lastDragVelocityRef.current = {
      x: 0,
      y: 0
    };
    swipeCancelBaselineRef.current = position;
    lastMovePosRef.current = position;
    swipeThresholdRef.current = swipeThresholdDefault;
    swipeThresholdFunctionRef.current = typeof swipeThresholdProp === 'function' ? swipeThresholdProp : null;
    if (element) {
      elementSizeRef.current = {
        width: element.offsetWidth,
        height: element.offsetHeight
      };
      resolveSwipeThreshold(primaryDirection);
      const transform = (0, _getElementTransform.getElementTransform)(element);
      initialTransformRef.current = transform;
      dragOffsetRef.current = {
        x: transform.x,
        y: transform.y
      };
      recordDragSample({
        x: transform.x,
        y: transform.y
      }, swipeStartTimeRef.current);
      if (!('touches' in event)) {
        safelyChangePointerCapture(element, event.pointerId, 'setPointerCapture');
      }
    }
    onSwipeStart?.(event.nativeEvent);
    setSwiping(true);
    isFirstPointerMoveRef.current = true;
    updateSwipeProgress(0);
    syncDragStyles(true);
    return true;
  }
  function resetPendingSwipeState() {
    pendingSwipeStartPosRef.current = null;
    touchGestureRef.current = null;
    lastMovePosRef.current = null;
  }
  function cancelSwipeInteraction(event) {
    resetPendingSwipeState();
    if (!isSwipingRef.current) {
      return;
    }
    setSwiping(false);
    const resolvedInitialTransform = initialTransformRef.current;
    dragOffsetRef.current = {
      x: resolvedInitialTransform.x,
      y: resolvedInitialTransform.y
    };
    sawPrimaryButtonsOnMoveRef.current = false;
    syncDragStyles(false);
    const element = elementRef.current;
    if (element) {
      safelyChangePointerCapture(element, event.pointerId, 'releasePointerCapture');
    }
    updateSwipeProgress(0, {
      deltaX: 0,
      deltaY: 0,
      direction: undefined
    });
    onCancel?.(event.nativeEvent);
  }
  function createTouchGesture(event, position) {
    if (!isTouchLikeEvent(event)) {
      return null;
    }
    const nativeEvent = event.nativeEvent;
    const crossScrollAxis = scrollAxis === 'vertical' ? 'horizontal' : 'vertical';
    const pageRoot = (0, _owner.ownerDocument)(elementRef.current).documentElement;
    // Scroll containers are found from the element the touch landed on, which the browser scrolls,
    // rather than the element under the point. The search stops before `body`, so the page
    // scroller never gates the gesture: the swiped element is positioned relative to the viewport,
    // and a reset like `html, body { height: 100%; overflow: auto }` makes `body` a real scroll
    // container.
    const eventTarget = (0, _shadowDom.getTarget)(nativeEvent);
    const scrollTarget = (0, _scrollable.findScrollableAncestor)(eventTarget, pageRoot, scrollAxis);
    // `x`/`y` hand touch drags along that axis to the element, so a cross-axis value is
    // arbitrated like a native cross-axis scroller.
    const crossAxisIgnoreTarget = (0, _shadowDom.closest)(getTargetAtPoint(position, nativeEvent), AXIS_SWIPE_IGNORE_SELECTORS[crossScrollAxis]);
    const hasCrossAxisGestureTarget = (0, _scrollable.findScrollableAncestor)(eventTarget, pageRoot, crossScrollAxis) != null || crossAxisIgnoreTarget != null;
    return {
      startX: position.x,
      startY: position.y,
      lastX: position.x,
      lastY: position.y,
      scrollTarget,
      axisOwner: hasCrossAxisGestureTarget ? 'pending' : 'swipe',
      allowSwipe: false
    };
  }

  // Returns the gesture after a touchmove: which axis won it, and whether the swipe may take over
  // from the scroll container's edge.
  function arbitrateTouchGesture(gesture, event, touch, claimsNativeEvent) {
    const isVertical = scrollAxis === 'vertical';
    // Only a listener that can cancel the move learns from `cancelable` that the browser has
    // already committed it to a native scroll. React's passive listeners never cancel moves.
    const committedToNativeScroll = claimsNativeEvent && !event.cancelable;
    const axisOwner = attributeTouchAxis(gesture, touch, isVertical, committedToNativeScroll);
    const nextGesture = {
      ...gesture,
      axisOwner,
      lastX: touch.clientX,
      lastY: touch.clientY
    };
    const scrollTarget = gesture.scrollTarget;
    const swipeAxisDelta = isVertical ? touch.clientY - gesture.lastY : touch.clientX - gesture.lastX;
    const waitsForScrollEdge = axisOwner === 'swipe' && scrollTarget != null && swipeAxisDelta !== 0 && !gesture.allowSwipe;
    if (!waitsForScrollEdge) {
      return nextGesture;
    }
    const movement = isVertical ? {
      x: 0,
      y: swipeAxisDelta
    } : {
      x: swipeAxisDelta,
      y: 0
    };
    const canSwipeFromScrollEdge = scrollEdgeDirections.some(direction => getDisplacement(direction, movement.x, movement.y) > 0 && isAtSwipeStartEdge(scrollTarget, direction));
    // A move committed to a native scroll can't be taken over by the swipe.
    return {
      ...nextGesture,
      allowSwipe: !committedToNativeScroll && canSwipeFromScrollEdge
    };
  }

  // `none` blocks a move over a scroll container that can't scroll on the swipe axis, so the page
  // doesn't scroll instead.
  function getTouchMoveOwner(gesture) {
    if (gesture.axisOwner !== 'swipe') {
      return 'native';
    }
    const scrollTarget = gesture.scrollTarget;
    if (!scrollTarget) {
      return 'swipe';
    }
    if (getMaxScroll(scrollTarget, scrollAxis) <= 0) {
      return 'none';
    }
    return gesture.allowSwipe ? 'swipe' : 'native';
  }
  const handleStart = (0, _useStableCallback.useStableCallback)(event => {
    if (!enabled) {
      return;
    }
    if (event.defaultPrevented || event.nativeEvent.defaultPrevented) {
      return;
    }
    if (!('touches' in event) && event.button !== 0) {
      return;
    }
    const startPos = getPrimaryPointerPosition(event);
    if (!startPos) {
      return;
    }
    pendingSwipeStartPosRef.current = startPos;
    pendingSwipeStartTimeRef.current = getValidTimeStamp(event.timeStamp);
    sawPrimaryButtonsOnMoveRef.current = !('touches' in event);
    const touchGesture = createTouchGesture(event, startPos);
    touchGestureRef.current = touchGesture;
    if (canTouchGestureStartSwipe(touchGesture) && isAllowedToStart(startPos, event) && startSwipeAtPosition(event, startPos)) {
      pendingSwipeStartPosRef.current = null;
    }
  });
  function handleMoveCore(event, position, movement) {
    if (!enabled || !isSwipingRef.current) {
      return;
    }
    if (!('touches' in event)) {
      // Prevent text selection on Safari
      event.preventDefault();
    }
    if (isFirstPointerMoveRef.current) {
      isFirstPointerMoveRef.current = false;
      // Reset the drag origin to the first move's position to absorb the gap between the press and
      // the first move event — notably on iOS touch, where the first `touchmove` arrives already
      // offset from the `touchstart` — which would otherwise make the dragged element jump. This
      // only matters when an element follows the pointer; when `trackDrag` is false (e.g. the
      // swipe-area, which only opens the drawer) keep the original press position so a quick flick
      // still registers: on a low-refresh-rate display the whole travel can land in this single
      // first move, and discarding it would drop the gesture.
      if (trackDrag) {
        dragStartPosRef.current = position;
        const moveTime = getValidTimeStamp(event.timeStamp);
        if (moveTime !== null) {
          swipeStartTimeRef.current = moveTime;
        }
        lastDragSampleRef.current = null;
        hasStationarySampleRef.current = false;
      }
    }
    swipeCancelBaselineRef.current = updateSwipeCancelBaseline(swipeCancelBaselineRef.current, position, movement);
    const deltaX = position.x - dragStartPosRef.current.x;
    const deltaY = position.y - dragStartPosRef.current.y;
    const cancelDeltaY = position.y - swipeCancelBaselineRef.current.y;
    const cancelDeltaX = position.x - swipeCancelBaselineRef.current.x;
    if (!intendedSwipeDirectionRef.current) {
      let candidate;
      if (Math.abs(deltaX) >= Math.abs(deltaY)) {
        candidate = deltaX > 0 ? 'right' : 'left';
      } else {
        candidate = deltaY > 0 ? 'down' : 'up';
      }
      if (directions.includes(candidate)) {
        intendedSwipeDirectionRef.current = candidate;
        maxSwipeDisplacementRef.current = getDisplacement(candidate, deltaX, deltaY);
        resolveSwipeThreshold(candidate);
      }
    } else {
      const direction = intendedSwipeDirectionRef.current;
      const currentDisplacement = getDisplacement(direction, cancelDeltaX, cancelDeltaY);
      if (currentDisplacement > swipeThresholdRef.current) {
        cancelledSwipeRef.current = false;
      } else if (shouldCancelReverseSwipe(directions, maxSwipeDisplacementRef.current, currentDisplacement)) {
        // Mark that a change-of-mind has occurred
        cancelledSwipeRef.current = true;
      }
    }
    const dampedDelta = applyDirectionalDamping(deltaX, deltaY, directions);
    let newOffsetX = initialTransformRef.current.x;
    let newOffsetY = initialTransformRef.current.y;
    if (hasHorizontal) {
      newOffsetX += dampedDelta.x;
    }
    if (hasVertical) {
      newOffsetY += dampedDelta.y;
    }

    // Only rewrite drag styles when the drag offset actually changed. `syncDragStyles` writes the
    // raw (undamped) frozen transform and movement vars, relying on the consumer's `onProgress`
    // to overwrite them with damped styles — but `updateSwipeProgress` dedupes unchanged
    // deltas and skips `onProgress`. A move that doesn't change the offset (e.g. the cursor
    // pinned at a screen edge during an off-screen drag, jittering only on the ignored axis)
    // would otherwise reinstate the raw styles with no correction, jumping the element to the
    // undamped position.
    const previousOffset = dragOffsetRef.current;
    const offsetChanged = newOffsetX !== previousOffset.x || newOffsetY !== previousOffset.y;
    dragOffsetRef.current = {
      x: newOffsetX,
      y: newOffsetY
    };
    if (offsetChanged) {
      syncDragStyles(true);
    }
    recordDragSample({
      x: newOffsetX,
      y: newOffsetY
    }, getValidTimeStamp(event.timeStamp));
    const dragDeltaX = newOffsetX - initialTransformRef.current.x;
    const dragDeltaY = newOffsetY - initialTransformRef.current.y;
    const progressDetails = {
      deltaX: dragDeltaX,
      deltaY: dragDeltaY,
      direction: intendedSwipeDirectionRef.current
    };
    let progress = 0;
    const progressDirection = primaryDirection ?? intendedSwipeDirectionRef.current;
    if (progressDirection) {
      const size = progressDirection === 'left' || progressDirection === 'right' ? elementSizeRef.current.width : elementSizeRef.current.height;
      const scale = initialTransformRef.current.scale || 1;
      const progressDisplacement = getDisplacement(progressDirection, dragDeltaX, dragDeltaY);
      if (size > 0 && scale > 0 && progressDisplacement > 0) {
        progress = progressDisplacement / (size * scale);
      }
    }
    updateSwipeProgress(progress, progressDetails);
  }
  const handleEnd = (0, _useStableCallback.useStableCallback)(event => {
    if (!enabled) {
      return;
    }
    const resolvedDragOffset = dragOffsetRef.current;
    const resolvedInitialTransform = initialTransformRef.current;
    const deltaX = resolvedDragOffset.x - resolvedInitialTransform.x;
    const deltaY = resolvedDragOffset.y - resolvedInitialTransform.y;
    const progressDetails = {
      deltaX,
      deltaY,
      direction: intendedSwipeDirectionRef.current
    };
    if (!isSwipingRef.current) {
      resetPendingSwipeState();
      updateSwipeProgress(0, progressDetails);
      return;
    }
    setSwiping(false);
    resetPendingSwipeState();
    sawPrimaryButtonsOnMoveRef.current = false;
    const element = elementRef.current;
    if (element && !('touches' in event)) {
      safelyChangePointerCapture(element, event.pointerId, 'releasePointerCapture');
    }
    const startTime = swipeStartTimeRef.current;
    const endTime = getValidTimeStamp(event.timeStamp);
    const durationMs = startTime !== null && endTime !== null && endTime > startTime ? endTime - startTime : 0;
    const velocityDurationMs = durationMs > 0 ? Math.max(durationMs, MIN_VELOCITY_DURATION_MS) : 0;
    const velocityX = velocityDurationMs > 0 ? deltaX / velocityDurationMs : 0;
    const velocityY = velocityDurationMs > 0 ? deltaY / velocityDurationMs : 0;
    let releaseVelocityX = lastDragVelocityRef.current.x;
    let releaseVelocityY = lastDragVelocityRef.current.y;
    const lastSample = lastDragSampleRef.current;
    if (lastSample && endTime !== null && endTime >= lastSample.time) {
      const ageMs = endTime - lastSample.time;
      if (ageMs <= MAX_RELEASE_VELOCITY_AGE_MS) {
        const sampleDurationMs = Math.max(ageMs, MIN_RELEASE_VELOCITY_DURATION_MS);
        const deltaFromLastSampleX = resolvedDragOffset.x - lastSample.x;
        const deltaFromLastSampleY = resolvedDragOffset.y - lastSample.y;
        const sampleVelocityX = deltaFromLastSampleX / sampleDurationMs;
        const sampleVelocityY = deltaFromLastSampleY / sampleDurationMs;
        if (Math.abs(deltaFromLastSampleX) >= MIN_VELOCITY_SAMPLE_DISTANCE) {
          releaseVelocityX = sampleVelocityX;
        }
        if (Math.abs(deltaFromLastSampleY) >= MIN_VELOCITY_SAMPLE_DISTANCE) {
          releaseVelocityY = sampleVelocityY;
        }
      } else {
        releaseVelocityX = 0;
        releaseVelocityY = 0;
      }
    }
    const releaseDecision = onRelease?.({
      event: event.nativeEvent,
      direction: intendedSwipeDirectionRef.current,
      deltaX,
      deltaY,
      velocityX,
      velocityY,
      releaseVelocityX,
      releaseVelocityY
    });
    let dismissDirection;
    if (releaseDecision !== undefined) {
      dismissDirection = releaseDecision === false ? undefined : releaseDecision;
    } else if (!cancelledSwipeRef.current) {
      dismissDirection = getDismissDirection(directions, deltaX, deltaY, swipeThresholdRef.current);
    }
    if (dismissDirection) {
      setDragDismissed(true);
      syncDragStyles(false);
      onDismiss?.(event.nativeEvent, {
        direction: dismissDirection
      });
    } else {
      dragOffsetRef.current = {
        x: resolvedInitialTransform.x,
        y: resolvedInitialTransform.y
      };
      syncDragStyles(false);
      updateSwipeProgress(0, progressDetails);
    }
  });
  const handleMove = (0, _useStableCallback.useStableCallback)(event => {
    const currentPos = getPrimaryPointerPosition(event);
    if (!currentPos) {
      return;
    }
    let endAfterMove = false;
    if (!('touches' in event)) {
      const hasPrimaryButton = event.buttons % 2 === 1;
      if (hasPrimaryButton) {
        sawPrimaryButtonsOnMoveRef.current = true;
      }

      // Cancel the swipe if a non-primary button takes over the interaction.
      // This handles cases where a right-click interrupts dragging.
      if (event.buttons !== 0 && !hasPrimaryButton) {
        cancelSwipeInteraction(event);
        return;
      }

      // A `buttons: 0` pointermove means the primary button was already released, so the gesture is
      // over even if no pointerup reached us. On fast trackpad flicks this trailing move is
      // dispatched just before pointerup; treat it as the release (mirroring touchend) instead of
      // cancelling and snapping the element back.
      if (event.buttons === 0 && sawPrimaryButtonsOnMoveRef.current) {
        if (!isSwipingRef.current) {
          // The gesture never activated — discard it.
          handleEnd(event);
          return;
        }
        // This release move can itself carry the threshold-crossing displacement (and the peak
        // release velocity), so let it flow through `handleMoveCore` below to update the drag
        // offset / velocity sample, then commit the release afterwards.
        endAfterMove = true;
      }
    }
    if (!isSwiping && pendingSwipeStartPosRef.current) {
      if (!isTouchLikeEvent(event) && (event.defaultPrevented || event.nativeEvent.defaultPrevented)) {
        resetPendingSwipeState();
        return;
      }
      const touchGesture = touchGestureRef.current;
      if (!canTouchGestureStartSwipe(touchGesture)) {
        return;
      }
      if (isAllowedToStart(currentPos, event)) {
        const pendingStartPos = pendingSwipeStartPosRef.current;
        // A swipe released by a scroll edge keeps the travel since the press so quick flicks
        // can dismiss. Without a dragged element there is nothing to jump, so a touch swipe that
        // starts on a move (for example after cross-axis attribution) keeps it too.
        const startFromPress = touchGesture != null && (touchGesture.scrollTarget != null || !trackDrag);
        if (startSwipeAtPosition(event, currentPos)) {
          pendingSwipeStartPosRef.current = null;
          // By default the swipe starts from the current in-bounds position without dropping
          // follow-up move displacement; this avoids jumps when entering from outside the
          // element while keeping swipe tracking responsive on the next move.
          if (pendingStartPos && startFromPress) {
            // Preserve displacement between touchstart and the move that activates swipe from
            // a scroll-edge so quick flicks can dismiss.
            dragStartPosRef.current = pendingStartPos;
            swipeCancelBaselineRef.current = pendingStartPos;
            lastMovePosRef.current = pendingStartPos;
            isFirstPointerMoveRef.current = false;
            // Without a dragged element only the release velocity matters, so the travel since the
            // press also keeps its duration. A dragged element decides on average velocity, which a
            // pause before the flick would dilute.
            const pressTime = pendingSwipeStartTimeRef.current;
            const startSample = lastDragSampleRef.current;
            if (!trackDrag && pressTime !== null && startSample) {
              swipeStartTimeRef.current = pressTime;
              lastDragSampleRef.current = {
                ...startSample,
                time: pressTime
              };
            }
          }
        }
      }
    }
    const previousPos = lastMovePosRef.current;
    const movement = previousPos === null ? {
      x: 0,
      y: 0
    } : {
      x: currentPos.x - previousPos.x,
      y: currentPos.y - previousPos.y
    };
    lastMovePosRef.current = currentPos;
    handleMoveCore(event, currentPos, movement);

    // `endAfterMove` is only set in the non-touch branch above; the `'touches'` guard re-narrows the
    // event type for `handleEnd` after the shared move handling has run.
    if (endAfterMove && !('touches' in event)) {
      handleEnd(event);
    }
  });

  // `claimsNativeEvent` is set for moves from a consumer's non-passive capture-phase listener, which
  // can cancel the native scroll. React's delegated touch listeners are passive.
  function feedTouchMove(nativeEvent, currentTarget, claimsNativeEvent) {
    const gesture = touchGestureRef.current;
    const touch = nativeEvent.touches[0];
    if (!gesture || !touch) {
      return;
    }

    // Leave pinch zoom and text selection adjustments on iOS Safari to the browser.
    if (nativeEvent.touches.length === 2) {
      touchGestureRef.current = {
        ...gesture,
        lastX: touch.clientX,
        lastY: touch.clientY
      };
      return;
    }
    const nextGesture = arbitrateTouchGesture(gesture, nativeEvent, touch, claimsNativeEvent);
    touchGestureRef.current = nextGesture;
    const owner = getTouchMoveOwner(nextGesture);
    if (owner === 'native') {
      return;
    }
    if (claimsNativeEvent) {
      if (nativeEvent.cancelable) {
        nativeEvent.preventDefault();
      }
      // Claim the gesture before React's delegated touch handlers see it; dispatching the move
      // through React re-rasterizes the swiped content on every frame.
      nativeEvent.stopPropagation();
    }
    if (owner !== 'swipe') {
      return;
    }
    handleMove({
      touches: nativeEvent.touches,
      currentTarget,
      nativeEvent,
      defaultPrevented: nativeEvent.defaultPrevented,
      timeStamp: nativeEvent.timeStamp
    });
  }

  // Feeds a native touchmove into the swipe pipeline. Used by consumers that claim the gesture
  // in a capture-phase listener and stop it from reaching React's delegated touch handlers.
  const moveNative = (0, _useStableCallback.useStableCallback)((nativeEvent, currentTarget) => {
    feedTouchMove(nativeEvent, currentTarget, true);
  });
  const handleReactTouchMove = (0, _useStableCallback.useStableCallback)(event => {
    feedTouchMove(event.nativeEvent, event.currentTarget, false);
  });
  const getDragStyles = React.useCallback(() => {
    // Read `isSwipingRef`, not the lagging `isSwiping` state, to match the imperative writer
    // `syncDragStyles`. Otherwise a render that commits before `setSwiping(true)` flushes strips the
    // transform it just wrote, flashing the popup to its resting position for a frame.
    const swiping = isSwipingRef.current;
    const dragOffset = dragOffsetRef.current;
    const initialTransform = initialTransformRef.current;
    const deltaX = dragOffset.x - initialTransform.x;
    const deltaY = dragOffset.y - initialTransform.y;
    if (!swiping && deltaX === 0 && deltaY === 0 && !dragDismissed) {
      return {
        [movementCssVars.x]: '0px',
        [movementCssVars.y]: '0px'
      };
    }
    return {
      transition: swiping ? 'none' : undefined,
      // While swiping, freeze the element at its current visual transform so it doesn't snap to the
      // end position.
      transform: swiping ? getDragTransform(dragOffset, initialTransform.scale) : undefined,
      [movementCssVars.x]: `${deltaX}px`,
      [movementCssVars.y]: `${deltaY}px`
    };
  }, [dragDismissed, movementCssVars]);
  return {
    swiping: isSwiping,
    dragDismissed,
    pointerProps: enabled ? {
      onPointerDown: handleStart,
      onPointerMove: handleMove,
      onPointerUp: handleEnd,
      onPointerCancel: handleEnd
    } : {},
    touchProps: enabled ? {
      onTouchStart: handleStart,
      onTouchMove: handleReactTouchMove,
      onTouchEnd: handleEnd,
      onTouchCancel: handleEnd
    } : {},
    moveNative,
    getDragStyles,
    reset
  };
}
function getMaxScroll(scrollTarget, axis) {
  return axis === 'vertical' ? (0, _scrollEdges.getMaxScrollOffset)(scrollTarget.scrollHeight, scrollTarget.clientHeight) : (0, _scrollEdges.getMaxScrollOffset)(scrollTarget.scrollWidth, scrollTarget.clientWidth);
}

// A swipe toward `down`/`right` leaves a scroll container from its start edge, `up`/`left` from its
// end edge.
function isAtSwipeStartEdge(scrollTarget, direction) {
  if (direction === 'down' || direction === 'up') {
    return direction === 'down' ? scrollTarget.scrollTop <= 0 : scrollTarget.scrollTop >= getMaxScroll(scrollTarget, 'vertical');
  }
  const {
    scrollLeft
  } = scrollTarget;
  const max = getMaxScroll(scrollTarget, 'horizontal');
  const style = (0, _owner.ownerWindow)(scrollTarget).getComputedStyle(scrollTarget);
  const reversed = style.flexDirection === 'row-reverse' && style.display.includes('flex');
  const originOnRight = style.direction === 'rtl' !== reversed;
  const offset = originOnRight ? -scrollLeft : scrollLeft;
  // At fractional zoom, the far edge can fall just under 2px short of the rounded range.
  // Round up before allowing 1px of error, but never count the origin as the far edge.
  return direction === (originOnRight ? 'left' : 'right') ? offset <= 0 : offset > 0 && max - Math.ceil(offset) <= _scrollEdges.SCROLL_EDGE_TOLERANCE_PX;
}
function canTouchGestureStartSwipe(gesture) {
  if (!gesture) {
    return true;
  }
  return gesture.scrollTarget ? gesture.allowSwipe : gesture.axisOwner === 'swipe';
}

/**
 * Attributes a touch over a cross-axis gesture target (a native scroll, or an element marked with
 * the cross-axis `data-base-ui-swipe-ignore` value) to the swipe axis or the cross axis.
 * Stays `pending` while neither axis has passed the slop.
 */
function attributeTouchAxis(gesture, touch, isVerticalSwipeAxis, committedToNativeScroll) {
  // Attribution happens once per gesture. Re-arbitrating after the swipe axis has won would let
  // the slop checks below fire mid-drag (the slop is measured from the touch origin, which is never
  // re-baselined), freezing the element and dropping `preventDefault()`.
  if (gesture.axisOwner !== 'pending') {
    return gesture.axisOwner;
  }

  // Claiming a gesture the browser has already committed to a native scroll would drag the element
  // alongside the scrolling content.
  if (committedToNativeScroll) {
    return 'native';
  }
  const deltaX = Math.abs(touch.clientX - gesture.startX);
  const deltaY = Math.abs(touch.clientY - gesture.startY);
  const swipeAxisDelta = isVerticalSwipeAxis ? deltaY : deltaX;
  const crossAxisDelta = isVerticalSwipeAxis ? deltaX : deltaY;
  if (crossAxisDelta >= AXIS_LOCK_SLOP && crossAxisDelta > swipeAxisDelta + AXIS_LOCK_BIAS) {
    return 'native';
  }

  // Until either axis passes the slop, the move is left alone: on iOS, `preventDefault()` on the
  // first cancelable touchmove cancels native scrolling for the entire gesture, which would lock a
  // cross-axis scroll that only passes the slop on a later move.
  return swipeAxisDelta >= AXIS_LOCK_SLOP ? 'swipe' : 'pending';
}