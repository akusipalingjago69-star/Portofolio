"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.DrawerViewport = void 0;
var React = _interopRequireWildcard(require("react"));
var ReactDOM = _interopRequireWildcard(require("react-dom"));
var _dom = require("@floating-ui/utils/dom");
var _addEventListener = require("@base-ui/utils/addEventListener");
var _owner = require("@base-ui/utils/owner");
var _useAnimationFrame = require("@base-ui/utils/useAnimationFrame");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _clamp = require("@base-ui/utils/clamp");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _DialogRootContext = require("../../dialog/root/DialogRootContext");
var _DialogViewport = require("../../dialog/viewport/DialogViewport");
var DialogViewportDataAttributes = _interopRequireWildcard(require("../../dialog/viewport/DialogViewportDataAttributes"));
var _mergeProps = require("../../merge-props");
var _DrawerRootContext = require("../root/DrawerRootContext");
var _useDrawerSnapPoints = require("../root/useDrawerSnapPoints");
var _DrawerProviderContext = require("../provider/DrawerProviderContext");
var _useSwipeDismiss = require("../../utils/useSwipeDismiss");
var DrawerPopupCssVars = _interopRequireWildcard(require("../popup/DrawerPopupCssVars"));
var DrawerPopupDataAttributes = _interopRequireWildcard(require("../popup/DrawerPopupDataAttributes"));
var DrawerBackdropCssVars = _interopRequireWildcard(require("../backdrop/DrawerBackdropCssVars"));
var _drawerContentAttribute = require("../content/drawerContentAttribute");
var _reasons = require("../../internals/reasons");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _DrawerViewportContext = require("./DrawerViewportContext");
var _stateAttributesMapping = require("../../internals/stateAttributesMapping");
var _constants = require("../../internals/constants");
var _getElementAtPoint = require("../../utils/getElementAtPoint");
var _element = require("../../utils/popups/element");
var _DrawerVirtualKeyboardContext = require("../virtual-keyboard-provider/DrawerVirtualKeyboardContext");
var _jsxRuntime = require("react/jsx-runtime");
const MIN_SWIPE_THRESHOLD = 10;
const FAST_SWIPE_VELOCITY = 0.5;
const SNAP_VELOCITY_THRESHOLD = 0.5;
const SNAP_VELOCITY_MULTIPLIER = 300;
const MAX_SNAP_VELOCITY = 4;
const MIN_SWIPE_RELEASE_VELOCITY = 0.2;
const MAX_SWIPE_RELEASE_VELOCITY = 4;
const MIN_SWIPE_RELEASE_DURATION_MS = 80;
const MAX_SWIPE_RELEASE_DURATION_MS = 360;
const MIN_SWIPE_RELEASE_SCALAR = 0.1;
const MAX_SWIPE_RELEASE_SCALAR = 1;
// Pointer drags are ignored on any `data-base-ui-swipe-ignore` element and on `Drawer.Content`.
const POINTER_SWIPE_IGNORE_SELECTOR = `${_constants.BASE_UI_SWIPE_IGNORE_SELECTOR},[${_drawerContentAttribute.DRAWER_CONTENT_ATTRIBUTE}]`;

/**
 * A positioning container for the drawer popup that can be made scrollable.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Drawer](https://base-ui.com/react/components/drawer)
 */
const DrawerViewport = exports.DrawerViewport = /*#__PURE__*/React.forwardRef(function DrawerViewport(props, forwardedRef) {
  const {
    render,
    className,
    style,
    children,
    ...elementProps
  } = props;
  const store = (0, _DialogRootContext.useDialogRootContext)();
  const popupRef = store.context.popupRef;
  const backdropRef = store.context.backdropRef;
  const {
    swipeDirection,
    notifyParentSwipingChange,
    notifyParentSwipeProgressChange,
    frontmostHeight,
    snapToSequentialPoints,
    swipeAreaActiveRef
  } = (0, _DrawerRootContext.useDrawerRootContext)();
  const providerContext = (0, _DrawerProviderContext.useDrawerProviderContext)();
  const {
    snapPoints,
    resolvedSnapPoints,
    activeSnapPoint,
    activeSnapPointOffset,
    setActiveSnapPoint,
    popupHeight
  } = (0, _useDrawerSnapPoints.useDrawerSnapPoints)();
  const open = store.useState('open');
  const mounted = store.useState('mounted');
  const nested = store.useState('nested');
  const nestedOpenDrawerCount = store.useState('nestedOpenDrawerCount');
  const viewportElement = store.useState('viewportElement');
  const popupElementState = store.useState('popupElement');
  const visualStateStore = providerContext?.visualStateStore;
  const nestedDrawerOpen = nestedOpenDrawerCount > 0;
  const crossScrollAxis = swipeDirection === 'left' || swipeDirection === 'right' ? 'vertical' : 'horizontal';
  const [swipeRelease, setSwipeRelease] = React.useState(null);
  const pendingSwipeCloseSnapPointRef = React.useRef(undefined);
  const resetSwipeRef = React.useRef(null);
  const controlledDismissFrame = (0, _useAnimationFrame.useAnimationFrame)();
  const swipingRef = React.useRef(false);
  const nestedSwipeActiveRef = React.useRef(false);
  // Set by a pen `pointerdown` until that pointer ends or its compatibility `touchstart` arrives.
  const ignoreNextTouchStartFromPenRef = React.useRef(false);
  // Lets a touch that started inside the popup keep activating the swipe after it leaves it.
  const touchStartedInPopupRef = React.useRef(false);
  const virtualKeyboard = (0, _DrawerVirtualKeyboardContext.useDrawerVirtualKeyboardContext)();
  const snapPointRange = React.useMemo(() => {
    if (!snapPoints || snapPoints.length < 2 || resolvedSnapPoints.length < 2 || swipeDirection !== 'down' && swipeDirection !== 'up') {
      return null;
    }
    const offsets = resolvedSnapPoints.map(point => point.offset).sort((a, b) => a - b);
    const minOffset = offsets[0];
    const nextOffset = offsets[1];
    const range = nextOffset - minOffset;
    return {
      minOffset,
      range
    };
  }, [resolvedSnapPoints, snapPoints, swipeDirection]);
  const snapPointProgress = snapPointRange && activeSnapPointOffset !== null ? (0, _clamp.clamp)((activeSnapPointOffset - snapPointRange.minOffset) / snapPointRange.range, 0, 1) : null;
  const hasSnapPoints = snapPoints != null && snapPoints.length > 0;
  const swipeDirections = [swipeDirection];
  if (hasSnapPoints && (swipeDirection === 'down' || swipeDirection === 'up')) {
    swipeDirections.push(swipeDirection === 'down' ? 'up' : 'down');
  }
  const setSwipeDismissed = (0, _useStableCallback.useStableCallback)(dismissed => {
    popupRef.current?.toggleAttribute(DrawerPopupDataAttributes.swipeDismiss, dismissed);
    backdropRef.current?.toggleAttribute(DrawerPopupDataAttributes.swipeDismiss, dismissed);
  });
  const clearSwipeRelease = (0, _useStableCallback.useStableCallback)(() => {
    setSwipeDismissed(false);
    popupRef.current?.removeAttribute(_stateAttributesMapping.TransitionStatusDataAttributes.endingStyle);
    setSwipeRelease(null);
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    backdropRef.current?.style.setProperty(DrawerPopupCssVars.swipeStrength, `${swipeRelease ?? 1}`);
  }, [backdropRef, swipeRelease]);
  const finishNestedSwipe = (0, _useStableCallback.useStableCallback)(() => {
    if (!nestedSwipeActiveRef.current) {
      return;
    }
    nestedSwipeActiveRef.current = false;
    notifyParentSwipingChange?.(false);
  });
  const applySwipeProgress = (0, _useStableCallback.useStableCallback)((resolvedProgress, notifyParent) => {
    const isActive = open && !nested;
    const swipeProgress = isActive ? resolvedProgress : 0;
    const nestedSwipeProgress = open ? resolvedProgress : 0;
    if (notifyParent && notifyParentSwipeProgressChange) {
      notifyParentSwipeProgressChange(nestedSwipeProgress);
      if (nestedSwipeProgress <= 0) {
        finishNestedSwipe();
      }
    }
    visualStateStore?.set({
      swipeProgress,
      frontmostHeight: swipeProgress > 0 ? frontmostHeight : 0
    });
    const backdropElement = backdropRef.current;
    if (!backdropElement) {
      return;
    }
    const showProgress = isActive && swipeProgress > 0;
    backdropElement.style.setProperty(DrawerBackdropCssVars.swipeProgress, showProgress ? `${swipeProgress}` : '0');
    if (showProgress && frontmostHeight > 0) {
      backdropElement.style.setProperty(DrawerPopupCssVars.height, `${frontmostHeight}px`);
    } else {
      backdropElement.style.removeProperty(DrawerPopupCssVars.height);
    }
  });
  function updateNestedSwipeActive(details) {
    if (nestedSwipeActiveRef.current || !details) {
      return;
    }
    const direction = details.direction ?? swipeDirection;
    const delta = (0, _useSwipeDismiss.getDisplacement)(direction, details.deltaX, details.deltaY);
    if (Math.abs(delta) < MIN_SWIPE_THRESHOLD) {
      return;
    }
    nestedSwipeActiveRef.current = true;
    notifyParentSwipingChange?.(true);
  }
  const swipe = (0, _useSwipeDismiss.useSwipeDismiss)({
    enabled: mounted && !nestedDrawerOpen,
    directions: swipeDirections,
    elementRef: popupRef,
    ignoreSelectorWhenTouch: false,
    ignoreScrollableAncestors: true,
    // Snap point navigation in the opposite direction never takes over from a scroll container.
    scrollEdgeDirections: [swipeDirection],
    movementCssVars: {
      x: DrawerPopupCssVars.swipeMovementX,
      y: DrawerPopupCssVars.swipeMovementY
    },
    onSwipeStart(event) {
      if ('touches' in event || event.pointerType === 'touch') {
        return;
      }
      const popupElement = popupRef.current;
      const selection = (0, _owner.ownerDocument)(popupElement).getSelection?.();
      if (selection && !selection.isCollapsed && hasSelectionEndpointWithin(selection, popupElement)) {
        selection.removeAllRanges();
      }
    },
    onSwipingChange(swiping) {
      swipingRef.current = swiping;
      setBackdropSwipingAttribute(backdropRef.current, swiping);
      if (!swiping && !notifyParentSwipeProgressChange) {
        finishNestedSwipe();
      }
    },
    swipeThreshold({
      element,
      direction
    }) {
      return getBaseSwipeThreshold(element, direction);
    },
    canStart(position, details) {
      const popupElement = popupRef.current;
      if (!popupElement) {
        return false;
      }
      const nativeEvent = details.nativeEvent;
      const touchLike = 'touches' in nativeEvent || nativeEvent.pointerType === 'touch';
      const touchStartedInPopup = touchLike && touchStartedInPopupRef.current;
      const elementAtPoint = (0, _getElementAtPoint.getElementAtPoint)(popupElement.getRootNode(), position.x, position.y);
      // Activation can be deferred until after a touch that started inside has left the popup.
      if (!touchStartedInPopup && !(0, _shadowDom.contains)(popupElement, elementAtPoint)) {
        return false;
      }
      if (touchLike && shouldIgnoreSwipeForTextSelection(popupElement.ownerDocument, popupElement)) {
        return false;
      }
      return true;
    },
    onProgress(progress, details) {
      const swiping = swipingRef.current;
      if (swiping) {
        updateNestedSwipeActive(details);
      }
      if (swiping && swipeDirection === 'down' && hasSnapPoints && details) {
        const popupElement = popupRef.current;
        if (popupElement) {
          popupElement.style.removeProperty('transform');
          popupElement.style.setProperty(DrawerPopupCssVars.swipeMovementY, `${(0, _useDrawerSnapPoints.getSnapPointSwipeMovement)(activeSnapPointOffset ?? 0, details.deltaY)}px`);
        }
      }
      let resolvedProgress = progress;
      if (snapPointRange && popupHeight > 0) {
        const baseOffset = activeSnapPointOffset ?? snapPointRange.minOffset;

        // Outside a drag the hook still reports the last drag deltas, both after a release and
        // on a gesture that never started (e.g. a press inside `Drawer.Content`). Recomputing
        // from them would re-apply drag progress to a drawer that rests on its snap point.
        if (swiping && details && Number.isFinite(details.deltaY)) {
          resolvedProgress = (0, _clamp.clamp)(((0, _clamp.clamp)(baseOffset + details.deltaY, 0, popupHeight) - snapPointRange.minOffset) / snapPointRange.range, 0, 1);
        } else if (snapPointProgress !== null) {
          resolvedProgress = snapPointProgress;
        }
      }

      // A parent drawer follows an active drag only, so drop it back to zero once the drag ends.
      if (!swiping) {
        notifyParentSwipeProgressChange?.(0);
        finishNestedSwipe();
      }
      applySwipeProgress(resolvedProgress, swiping);
    },
    onRelease({
      event,
      deltaX,
      deltaY,
      direction,
      velocityX,
      velocityY,
      releaseVelocityX,
      releaseVelocityY
    }) {
      const popupElement = popupRef.current;
      if (!popupElement) {
        clearSwipeRelease();
        return undefined;
      }
      const resolveSwipeRelease = resolvedDirection => {
        const size = getBaseSwipeSize(popupElement, resolvedDirection);
        if (size <= 0) {
          return null;
        }

        // The snap point base offset shifts the popup along the dismiss direction for both
        // `down` (+offset) and `up` (-offset), so it always adds to the directional translation.
        // Snap points only apply to those two directions.
        const snapPointBaseOffset = hasSnapPoints ? activeSnapPointOffset ?? 0 : 0;
        const translationAlongDirection = snapPointBaseOffset + (0, _useSwipeDismiss.getDisplacement)(resolvedDirection, deltaX, deltaY);
        const remainingDistance = Math.max(0, size - translationAlongDirection);
        if (remainingDistance <= 0) {
          return null;
        }
        const releaseVelocity = (0, _useSwipeDismiss.getDisplacement)(resolvedDirection, releaseVelocityX, releaseVelocityY);
        const directionalVelocity = Math.abs(releaseVelocity) > 0 ? releaseVelocity : (0, _useSwipeDismiss.getDisplacement)(resolvedDirection, velocityX, velocityY);
        if (directionalVelocity <= MIN_SWIPE_RELEASE_VELOCITY) {
          return null;
        }
        const clampedVelocity = (0, _clamp.clamp)(directionalVelocity, MIN_SWIPE_RELEASE_VELOCITY, MAX_SWIPE_RELEASE_VELOCITY);
        // The gesture hook supplies finite deltas and velocities. The guards above keep the
        // remaining distance and divisor positive, so the duration stays within [MIN, MAX] and the
        // resulting scalar within (0, 1].
        const durationMs = (0, _clamp.clamp)(remainingDistance / clampedVelocity, MIN_SWIPE_RELEASE_DURATION_MS, MAX_SWIPE_RELEASE_DURATION_MS);
        const normalizedDuration = (durationMs - MIN_SWIPE_RELEASE_DURATION_MS) / (MAX_SWIPE_RELEASE_DURATION_MS - MIN_SWIPE_RELEASE_DURATION_MS);
        return MIN_SWIPE_RELEASE_SCALAR + normalizedDuration * (MAX_SWIPE_RELEASE_SCALAR - MIN_SWIPE_RELEASE_SCALAR);
      };
      const startSwipeRelease = resolvedDirection => {
        // Start ending transition styles earlier and synchronously to prevent a period where
        // the popup appears stuck on release before the actual closing animation starts.
        finishNestedSwipe();
        setSwipeDismissed(true);
        popupElement.style.removeProperty('transition');
        popupElement.setAttribute(_stateAttributesMapping.TransitionStatusDataAttributes.endingStyle, '');
        ReactDOM.flushSync(() => {
          setSwipeRelease(resolveSwipeRelease(resolvedDirection));
        });
      };
      if (!hasSnapPoints) {
        if (!direction) {
          clearSwipeRelease();
          return undefined;
        }
        const directionalDelta = (0, _useSwipeDismiss.getDisplacement)(direction, deltaX, deltaY);
        if (directionalDelta <= 0) {
          clearSwipeRelease();
          return false;
        }
        const shouldClose = (0, _useSwipeDismiss.getDisplacement)(direction, velocityX, velocityY) >= FAST_SWIPE_VELOCITY || directionalDelta > getBaseSwipeThreshold(popupElement, direction);
        if (!shouldClose) {
          clearSwipeRelease();
          return false;
        }
        startSwipeRelease(direction);
        return direction;
      }
      if (swipeDirection !== 'down' && swipeDirection !== 'up') {
        clearSwipeRelease();
        return undefined;
      }
      if (!popupHeight) {
        clearSwipeRelease();
        return false;
      }
      if (resolvedSnapPoints.length === 0) {
        clearSwipeRelease();
        return undefined;
      }

      // `swipeDirection` is `down` or `up` here, so these are `deltaY`/`velocityY` or their negation.
      const dragDelta = (0, _useSwipeDismiss.getDisplacement)(swipeDirection, deltaX, deltaY);
      const dragDirection = Math.sign(dragDelta);
      let resolvedDirectionalVelocity = (0, _useSwipeDismiss.getDisplacement)(swipeDirection, releaseVelocityX, releaseVelocityY);
      if (dragDirection !== 0 && Math.abs(dragDelta) >= MIN_SWIPE_THRESHOLD) {
        const velocityDirection = Math.sign(resolvedDirectionalVelocity);
        if (velocityDirection !== 0 && velocityDirection !== dragDirection) {
          // Ignore touch reversals that would otherwise flip the snap decision.
          resolvedDirectionalVelocity = (0, _useSwipeDismiss.getDisplacement)(swipeDirection, velocityX, velocityY);
        }
      }
      const currentOffset = activeSnapPointOffset ?? 0;
      const dragTargetOffset = (0, _clamp.clamp)(currentOffset + dragDelta, 0, popupHeight);
      const velocityOffset = Math.abs(resolvedDirectionalVelocity) >= SNAP_VELOCITY_THRESHOLD ? (0, _clamp.clamp)(resolvedDirectionalVelocity, -MAX_SNAP_VELOCITY, MAX_SNAP_VELOCITY) * SNAP_VELOCITY_MULTIPLIER : 0;
      const targetOffset = snapToSequentialPoints ? dragTargetOffset : (0, _clamp.clamp)(dragTargetOffset + velocityOffset, 0, popupHeight);
      const snapPointEventDetails = (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.swipe, event);
      const settleInPlace = () => {
        // Reset nested swipe state now: the hook's trailing progress update is deduped
        // when the drag never produced dismissal progress, so it may not fire.
        applySwipeProgress(0, true);
        clearSwipeRelease();
        return false;
      };
      const settleOnSnapPoint = snapPoint => {
        setActiveSnapPoint(snapPoint.value, snapPointEventDetails);
        return settleInPlace();
      };
      const closeFromSnapPoints = fallbackSnapPoint => {
        // An unattributed gesture (e.g. a mostly horizontal flick) may settle on a snap
        // point but never dismisses the drawer.
        if (!direction) {
          return settleOnSnapPoint(fallbackSnapPoint);
        }
        setActiveSnapPoint(null, snapPointEventDetails);
        if (snapPointEventDetails.isCanceled) {
          // A canceled null snap point rejects dismissal before exit styles start.
          return settleInPlace();
        }
        pendingSwipeCloseSnapPointRef.current = activeSnapPoint;
        startSwipeRelease(swipeDirection);
        return swipeDirection;
      };
      if (snapToSequentialPoints) {
        const orderedSnapPoints = [...resolvedSnapPoints].sort((first, second) => first.offset - second.offset);
        const orderedOffsets = orderedSnapPoints.map(point => point.offset);
        const currentIndex = (0, _useDrawerSnapPoints.closestSnapPointIndex)(orderedOffsets, currentOffset);
        let targetSnapPoint = orderedSnapPoints[(0, _useDrawerSnapPoints.closestSnapPointIndex)(orderedOffsets, targetOffset)];
        const velocityDirection = Math.sign(resolvedDirectionalVelocity);
        const shouldAdvance = dragDirection !== 0 && velocityDirection !== 0 && velocityDirection === dragDirection && Math.abs(resolvedDirectionalVelocity) >= SNAP_VELOCITY_THRESHOLD;
        let effectiveTargetOffset = targetOffset;
        if (shouldAdvance) {
          const adjacentIndex = (0, _clamp.clamp)(currentIndex + dragDirection, 0, orderedSnapPoints.length - 1);
          if (adjacentIndex !== currentIndex) {
            const adjacentPoint = orderedSnapPoints[adjacentIndex];
            const shouldForceAdjacent = dragDirection > 0 ? targetOffset < adjacentPoint.offset : targetOffset > adjacentPoint.offset;
            if (shouldForceAdjacent) {
              targetSnapPoint = adjacentPoint;
              effectiveTargetOffset = adjacentPoint.offset;
            }
          } else if (dragDirection > 0) {
            return closeFromSnapPoints(targetSnapPoint);
          }
        }
        const closeDistance = Math.abs(effectiveTargetOffset - popupHeight);
        const snapDistance = Math.abs(effectiveTargetOffset - targetSnapPoint.offset);
        if (closeDistance < snapDistance) {
          return closeFromSnapPoints(targetSnapPoint);
        }
        return settleOnSnapPoint(targetSnapPoint);
      }
      const closestSnapPoint = resolvedSnapPoints[(0, _useDrawerSnapPoints.closestSnapPointIndex)(resolvedSnapPoints.map(point => point.offset), targetOffset)];
      if (resolvedDirectionalVelocity >= FAST_SWIPE_VELOCITY && dragDelta > 0) {
        return closeFromSnapPoints(closestSnapPoint);
      }
      const closeDistance = Math.abs(targetOffset - popupHeight);
      if (closeDistance < Math.abs(targetOffset - closestSnapPoint.offset)) {
        return closeFromSnapPoints(closestSnapPoint);
      }
      return settleOnSnapPoint(closestSnapPoint);
    },
    onDismiss(event) {
      visualStateStore?.set({
        swipeProgress: 0,
        frontmostHeight: 0
      });
      const backdropElement = backdropRef.current;
      if (backdropElement) {
        backdropElement.style.setProperty(DrawerBackdropCssVars.swipeProgress, '0');
        backdropElement.style.removeProperty(DrawerPopupCssVars.height);
      }
      const dismissEventDetails = (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.swipe, event);
      store.setOpen(false, dismissEventDetails);
      const restorePendingSnapPoint = () => {
        const pendingSnapPoint = pendingSwipeCloseSnapPointRef.current;
        if (pendingSnapPoint !== undefined) {
          setActiveSnapPoint(pendingSnapPoint, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.swipe, event));
        }
        pendingSwipeCloseSnapPointRef.current = undefined;
      };
      if (dismissEventDetails.isCanceled) {
        restorePendingSnapPoint();
        resetSwipeRef.current?.();
        clearSwipeRelease();
        return;
      }

      // In controlled mode, the effective open state may not have changed yet
      // (openProp takes precedence over state.open). Proceed optimistically with the
      // dismiss animation — React's Scheduler flushes before the next rAF, so we can
      // reliably check whether the parent accepted or rejected the close.
      // Note: if onOpenChange is asynchronous (e.g., closes the drawer after a network
      // call), the rAF check will see open === true, revert the animation, and the
      // drawer will close without animation when the parent eventually sets open={false}.
      if (store.select('open')) {
        controlledDismissFrame.request(() => {
          if (store.select('open')) {
            // Parent rejected: revert animation and restore snap point.
            restorePendingSnapPoint();
            clearSwipeRelease();
            resetSwipeRef.current?.();
          } else {
            // Parent accepted: clean up the ref.
            pendingSwipeCloseSnapPointRef.current = undefined;
          }
        });
        return;
      }
      pendingSwipeCloseSnapPointRef.current = undefined;
      setSwipeDismissed(true);
    }
  });
  const {
    moveNative: moveSwipeNative,
    reset: resetSwipe
  } = swipe;
  resetSwipeRef.current = resetSwipe;
  React.useEffect(() => {
    const rootElement = viewportElement ?? popupElementState;
    // A non-passive document listener makes all touch scrolling wait on the main thread.
    if (!rootElement || !open || !mounted) {
      return undefined;
    }
    const resolvedRootElement = rootElement;
    const doc = (0, _owner.ownerDocument)(resolvedRootElement);
    function handleNativeTouchMove(event) {
      // The virtual keyboard provider observes the move to tell a tap apart from a drag.
      // It must run even when the swipe gesture below claims the event with
      // `stopPropagation()`, which would otherwise prevent React's delegated handlers
      // (and the provider) from ever seeing the move.
      virtualKeyboard?.onTouchMove(event);
      if (nestedDrawerOpen || shouldIgnoreSwipeForTextSelection(doc, resolvedRootElement)) {
        return;
      }
      moveSwipeNative(event, resolvedRootElement);
    }
    return (0, _addEventListener.addEventListener)(doc, 'touchmove', handleNativeTouchMove, {
      passive: false,
      capture: true
    });
  }, [mounted, nestedDrawerOpen, open, popupElementState, moveSwipeNative, viewportElement, virtualKeyboard]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!snapPointRange || swipe.swiping) {
      return;
    }
    applySwipeProgress(!open || nested ? 0 : snapPointProgress ?? 0, false);
  }, [applySwipeProgress, frontmostHeight, nested, notifyParentSwipeProgressChange, open, snapPointProgress, snapPointRange, swipe.swiping, store, visualStateStore]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!notifyParentSwipeProgressChange) {
      return undefined;
    }
    if (!open) {
      notifyParentSwipeProgressChange(0);
    }
    return () => {
      notifyParentSwipeProgressChange(0);
    };
  }, [notifyParentSwipeProgressChange, open]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (open) {
      // Skip `resetSwipe` while `Drawer.SwipeArea` is driving the open: it zeroes the popup's
      // `--swipe-movement-*` (via `syncDragStyles(false)`), flashing it fully open for a frame.
      // `clearSwipeRelease` doesn't touch those vars, so always run it to clear any leftover
      // release state from a prior dismiss (e.g. when the popup is kept mounted).
      if (!swipeAreaActiveRef.current) {
        resetSwipe();
      }
      clearSwipeRelease();
    }
  }, [clearSwipeRelease, open, resetSwipe, swipeAreaActiveRef]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    const backdropElement = backdropRef.current;
    return () => {
      visualStateStore?.set({
        swipeProgress: 0,
        frontmostHeight: 0
      });
      setBackdropSwipingAttribute(backdropElement, false);
      // `data-swiping` is set on whichever backdrop is current when a swipe starts, which can
      // differ from the captured element if the backdrop mounted late or changed identity.
      // Reading the live ref here is intentional so the current backdrop is cleared too.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      const currentBackdrop = backdropRef.current;
      if (currentBackdrop !== backdropElement) {
        setBackdropSwipingAttribute(currentBackdrop, false);
      }
      finishNestedSwipe();
    };
  }, [backdropRef, finishNestedSwipe, visualStateStore]);
  const swipeProviderValue = React.useMemo(() => ({
    swiping: swipe.swiping,
    getDragStyles: swipe.getDragStyles,
    swipeStrength: swipeRelease,
    setSwipeDismissed
  }), [setSwipeDismissed, swipe.getDragStyles, swipe.swiping, swipeRelease]);
  function resetTouchTrackingState() {
    touchStartedInPopupRef.current = false;
    ignoreNextTouchStartFromPenRef.current = false;
  }

  // The hook ends the gesture the same way for `pointerup` and `pointercancel`.
  function handlePointerEnd(event) {
    ignoreNextTouchStartFromPenRef.current = false;
    if (event.pointerType !== 'touch') {
      swipe.pointerProps.onPointerUp?.(event);
    }
  }
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_DialogViewport.DialogViewport, {
    ref: forwardedRef,
    className: className,
    style: style,
    render: render,
    ...(0, _mergeProps.mergeProps)(elementProps, {
      onPointerDown(event) {
        if (!(0, _element.isEventTargetWithin)(event.nativeEvent, event.currentTarget)) {
          return;
        }
        ignoreNextTouchStartFromPenRef.current = event.pointerType === 'pen';
        if (!open || !mounted || nestedDrawerOpen) {
          return;
        }
        const elementAtPoint = (0, _getElementAtPoint.getElementAtPoint)(event.currentTarget.getRootNode(), event.clientX, event.clientY);
        // Pointer drags capture the pointer on press, so they can't wait to see which axis the
        // gesture takes; any `data-base-ui-swipe-ignore` value ignores them.
        if ((0, _shadowDom.closest)(elementAtPoint, POINTER_SWIPE_IGNORE_SELECTOR)) {
          return;
        }
        if (event.pointerType === 'touch') {
          return;
        }
        swipe.pointerProps.onPointerDown?.(event);
      },
      onPointerMove(event) {
        if (event.pointerType === 'touch') {
          return;
        }
        swipe.pointerProps.onPointerMove?.(event);
      },
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
      onTouchStart(event) {
        touchStartedInPopupRef.current = false;
        if (ignoreNextTouchStartFromPenRef.current) {
          ignoreNextTouchStartFromPenRef.current = false;
          return;
        }
        if (!open || !mounted || nestedDrawerOpen) {
          return;
        }
        const touch = event.touches[0];
        if (!touch || isTouchOnRangeInput(event)) {
          return;
        }
        const rootElement = event.currentTarget;
        const elementAtPoint = (0, _getElementAtPoint.getElementAtPoint)(rootElement.getRootNode(), touch.clientX, touch.clientY);
        const eventTarget = (0, _shadowDom.getTarget)(event.nativeEvent);
        const target = (0, _dom.isElement)(eventTarget) ? eventTarget : rootElement;
        if (!(0, _shadowDom.contains)(rootElement, target)) {
          return;
        }
        virtualKeyboard?.onTouchStart(event);

        // `x`/`y` hand touch drags along that axis to the element. Any value other than the
        // cross-axis one ignores the swipe outright; `useSwipeDismiss` arbitrates a cross-axis
        // element like a native cross-axis scroller.
        if ((0, _shadowDom.closest)(elementAtPoint, `${_constants.BASE_UI_SWIPE_IGNORE_SELECTOR}:not(${_useSwipeDismiss.AXIS_SWIPE_IGNORE_SELECTORS[crossScrollAxis]})`)) {
          return;
        }
        touchStartedInPopupRef.current = (0, _shadowDom.contains)(popupRef.current, elementAtPoint);
        swipe.touchProps.onTouchStart?.(event);
      },
      onTouchEnd(event) {
        virtualKeyboard?.onTouchEnd(event);
        resetTouchTrackingState();
        swipe.touchProps.onTouchEnd?.(event);
      },
      onTouchCancel(event) {
        virtualKeyboard?.onTouchCancel();
        resetTouchTrackingState();
        swipe.touchProps.onTouchCancel?.(event);
      },
      // Drawer popups use drawer-specific nested state attributes.
      // Suppress DialogViewport's generic nested dialog attribute.
      [DialogViewportDataAttributes.nestedDialogOpen]: undefined
    }),
    children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_DrawerViewportContext.DrawerViewportContext.Provider, {
      value: swipeProviderValue,
      children: children
    })
  });
});
if (process.env.NODE_ENV !== "production") DrawerViewport.displayName = "DrawerViewport";
function setBackdropSwipingAttribute(backdropElement, swiping) {
  backdropElement?.toggleAttribute(DrawerPopupDataAttributes.swiping, swiping);
}
function getBaseSwipeSize(element, direction) {
  return direction === 'left' || direction === 'right' ? element.offsetWidth : element.offsetHeight;
}
function getBaseSwipeThreshold(element, direction) {
  return Math.max(getBaseSwipeSize(element, direction) * 0.5, MIN_SWIPE_THRESHOLD);
}
function isTextSelectionControl(target) {
  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
}
function hasSelectionEndpointWithin(selection, target) {
  const anchorElement = (0, _dom.isElement)(selection.anchorNode) ? selection.anchorNode : selection.anchorNode?.parentElement;
  const focusElement = (0, _dom.isElement)(selection.focusNode) ? selection.focusNode : selection.focusNode?.parentElement;
  return (0, _shadowDom.contains)(target, anchorElement) || (0, _shadowDom.contains)(target, focusElement);
}
function shouldIgnoreSwipeForTextSelection(doc, rootElement) {
  const activeEl = (0, _shadowDom.activeElement)(doc);
  if (activeEl && (0, _shadowDom.contains)(rootElement, activeEl) && isTextSelectionControl(activeEl)) {
    const {
      selectionStart,
      selectionEnd
    } = activeEl;
    if (selectionStart != null && selectionEnd != null && selectionStart < selectionEnd) {
      return true;
    }
  }
  const selection = doc.getSelection?.();
  if (!selection || selection.isCollapsed) {
    return false;
  }
  return selection.containsNode(rootElement, true) || hasSelectionEndpointWithin(selection, rootElement);
}
function isTouchOnRangeInput(event) {
  const win = (0, _owner.ownerWindow)(event.currentTarget);
  return event.nativeEvent.composedPath().some(target => target instanceof win.HTMLInputElement && target.type === 'range');
}