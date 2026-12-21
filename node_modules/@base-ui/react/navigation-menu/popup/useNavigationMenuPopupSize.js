"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useNavigationMenuPopupSize = useNavigationMenuPopupSize;
var React = _interopRequireWildcard(require("react"));
var _addEventListener = require("@base-ui/utils/addEventListener");
var _owner = require("@base-ui/utils/owner");
var _useAnimationFrame = require("@base-ui/utils/useAnimationFrame");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useAnimationsFinished = require("../../internals/useAnimationsFinished");
var _stateAttributesMapping = require("../../internals/stateAttributesMapping");
var _getCssDimensions = require("../../utils/getCssDimensions");
var _setSharedFixedSize = require("../utils/setSharedFixedSize");
var NavigationMenuPopupCssVars = _interopRequireWildcard(require("./NavigationMenuPopupCssVars"));
var NavigationMenuPositionerCssVars = _interopRequireWildcard(require("../positioner/NavigationMenuPositionerCssVars"));
const EMPTY_SIZE = {
  width: 0,
  height: 0
};
/**
 * Owns the popup and positioner size variables for the whole navigation menu.
 * The popup is shared by every item, so a single owner runs one size transition at a time:
 * starting a new transition (value switch, content mutation, window resize or close) cancels
 * the pending work of the previous one.
 */
function useNavigationMenuPopupSize(parameters) {
  const {
    open,
    value,
    mounted,
    transitionStatus,
    contentRef
  } = parameters;
  const [popupElement, setPopupElement] = React.useState(null);
  const [positionerElement, setPositionerElement] = React.useState(null);
  const sizeFrame = (0, _useAnimationFrame.useAnimationFrame)();
  const mutationFrame = (0, _useAnimationFrame.useAnimationFrame)();
  const resizeFrame = (0, _useAnimationFrame.useAnimationFrame)();
  const runOnceAnimationsFinish = (0, _useAnimationsFinished.useAnimationsFinished)(popupElement);

  // Last rendered popup size, kept by the ResizeObserver. Content has already
  // changed by the time a transition starts, so this is the size to animate from.
  const renderedSizeRef = React.useRef(EMPTY_SIZE);
  const autoSizeResetRef = React.useRef(null);
  const cancelPendingWork = (0, _useStableCallback.useStableCallback)(() => {
    sizeFrame.cancel();
    mutationFrame.cancel();
    autoSizeResetRef.current?.abort();
    autoSizeResetRef.current = null;
  });
  function scheduleAutoSizeReset(popup) {
    const abortController = new AbortController();
    autoSizeResetRef.current = abortController;
    runOnceAnimationsFinish(() => {
      autoSizeResetRef.current = null;
      applyAutoSize(popup);
    }, abortController.signal);
  }
  const transitionToContentSize = (0, _useStableCallback.useStableCallback)((popup, positioner, from) => {
    cancelPendingWork();
    const measured = measureWithoutFixedSizes(popup, positioner);
    const target = {
      width: measured.width || renderedSizeRef.current.width,
      height: measured.height || renderedSizeRef.current.height
    };
    const start = from.width === 0 || from.height === 0 ? target : from;
    (0, _setSharedFixedSize.setPopupSize)(popup, start.width, start.height);
    (0, _setSharedFixedSize.setPositionerSize)(positioner, target.width, target.height);
    sizeFrame.request(() => {
      (0, _setSharedFixedSize.setPopupSize)(popup, target.width, target.height);
      scheduleAutoSizeReset(popup);
    });
  });
  const transitionInterruptedMutation = (0, _useStableCallback.useStableCallback)((popup, positioner, from) => {
    cancelPendingWork();
    if (from.width === 0 || from.height === 0) {
      return;
    }
    (0, _setSharedFixedSize.setSharedFixedSize)(popup, positioner, from.width, from.height);
    mutationFrame.request(() => {
      mutationFrame.request(() => {
        const measured = measureWithoutFixedSizes(popup, positioner);
        const target = {
          width: measured.width || from.width,
          height: measured.height || from.height
        };
        (0, _setSharedFixedSize.setSharedFixedSize)(popup, positioner, from.width, from.height);
        sizeFrame.request(() => {
          (0, _setSharedFixedSize.setSharedFixedSize)(popup, positioner, target.width, target.height);
          scheduleAutoSizeReset(popup);
        });
      });
    });
  });
  const syncToContentSize = (0, _useStableCallback.useStableCallback)((popup, positioner) => {
    cancelPendingWork();
    const measured = measureWithoutFixedSizes(popup, positioner);
    if (measured.width === 0 || measured.height === 0) {
      return;
    }
    renderedSizeRef.current = measured;
    applyAutoSize(popup);
    (0, _setSharedFixedSize.setPositionerSize)(positioner, measured.width, measured.height);
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (mounted) {
      return;
    }
    renderedSizeRef.current = EMPTY_SIZE;

    // A kept-mounted popup still holds the size frozen for its exit transition,
    // which the next open would otherwise animate from.
    if (popupElement && positionerElement) {
      clearFixedSizes(popupElement, positionerElement);
    }
  }, [mounted, popupElement, positionerElement]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!popupElement || typeof ResizeObserver !== 'function') {
      return undefined;
    }
    const resizeObserver = new ResizeObserver(() => {
      renderedSizeRef.current = {
        width: popupElement.offsetWidth,
        height: popupElement.offsetHeight
      };
    });
    resizeObserver.observe(popupElement);
    return () => {
      resizeObserver.disconnect();
    };
  }, [popupElement]);

  // The value whose content the popup was last sized for. A value switch has already
  // replaced the content when the layout effect runs, so the popup can no longer be
  // measured for the size to animate from.
  const sizedValueRef = React.useRef(null);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!open || !popupElement || !positionerElement) {
      sizedValueRef.current = null;
      return;
    }
    const contentReplaced = sizedValueRef.current != null && sizedValueRef.current !== value;
    sizedValueRef.current = value;
    const currentSize = getCurrentSize(popupElement, contentReplaced ? renderedSizeRef.current : null);
    transitionToContentSize(popupElement, positionerElement, currentSize);
  }, [open, value, transitionStatus, popupElement, positionerElement, transitionToContentSize]);

  // Freeze the last positioner size on close so the exit transition has a stable
  // size to animate from, including controlled closes that skip the interaction path.
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (open || !positionerElement || !popupElement) {
      return;
    }
    cancelPendingWork();
    const {
      style
    } = positionerElement;
    const positionerWidth = style.getPropertyValue(NavigationMenuPositionerCssVars.positionerWidth);
    const positionerHeight = style.getPropertyValue(NavigationMenuPositionerCssVars.positionerHeight);
    const width = parseFloat(positionerWidth);
    const height = parseFloat(positionerHeight);
    if (width > 0 && height > 0) {
      (0, _setSharedFixedSize.setSharedFixedSize)(popupElement, positionerElement, width, height);
    }
  }, [open, popupElement, positionerElement, cancelPendingWork]);
  React.useEffect(() => {
    if (!open || !popupElement || !positionerElement) {
      return undefined;
    }
    const win = (0, _owner.ownerWindow)(positionerElement);
    const unsubscribe = (0, _addEventListener.addEventListener)(win, 'resize', () => {
      resizeFrame.request(() => syncToContentSize(popupElement, positionerElement));
    });
    return () => {
      resizeFrame.cancel();
      unsubscribe();
    };
  }, [open, popupElement, positionerElement, resizeFrame, syncToContentSize]);
  React.useEffect(() => {
    // Passive effects run after every layout effect, so the active content has
    // claimed the shared ref by now regardless of where it renders in the tree.
    const observedElement = contentRef.current;
    if (!open || !observedElement || !popupElement || !positionerElement || typeof MutationObserver !== 'function') {
      return undefined;
    }
    const mutationObserver = new MutationObserver(() => {
      if (isStartingTransition(popupElement, transitionStatus)) {
        syncToContentSize(popupElement, positionerElement);
        return;
      }
      if (hasFixedPopupSize(popupElement)) {
        transitionInterruptedMutation(popupElement, positionerElement, {
          width: popupElement.offsetWidth || renderedSizeRef.current.width,
          height: popupElement.offsetHeight || renderedSizeRef.current.height
        });
      } else {
        transitionToContentSize(popupElement, positionerElement, renderedSizeRef.current);
      }
    });
    mutationObserver.observe(observedElement, {
      childList: true,
      subtree: true,
      characterData: true,
      // `keepMounted` submenu switches update dimensions by toggling hidden
      // content rather than inserting or removing content nodes.
      attributes: true,
      attributeFilter: ['hidden']
    });
    return () => {
      mutationObserver.disconnect();
    };
  }, [open, value, contentRef, popupElement, positionerElement, transitionStatus, transitionInterruptedMutation, transitionToContentSize, syncToContentSize]);
  React.useEffect(() => cancelPendingWork, [cancelPendingWork]);
  return {
    popupRef: setPopupElement,
    positionerRef: setPositionerElement
  };
}

/**
 * The status in the observer's closure can be stale, so the popup's starting style
 * attribute is checked as well.
 */
function isStartingTransition(popup, transitionStatus) {
  return transitionStatus === 'starting' || popup.hasAttribute(_stateAttributesMapping.TransitionStatusDataAttributes.startingStyle);
}
function hasFixedPopupSize(popup) {
  const width = popup.style.getPropertyValue(NavigationMenuPopupCssVars.popupWidth);
  const height = popup.style.getPropertyValue(NavigationMenuPopupCssVars.popupHeight);
  return width !== '' && width !== 'auto' && height !== '' && height !== 'auto';
}

/**
 * While a size transition is running the popup has fixed size variables, so its
 * rendered size is the in-flight animated size. Otherwise the popup is sized by its
 * content, so after the content was replaced the last observed size is used instead.
 */
function getCurrentSize(popup, sizeBeforeContentChange) {
  const canMeasure = hasFixedPopupSize(popup) || sizeBeforeContentChange == null || sizeBeforeContentChange.width === 0 || sizeBeforeContentChange.height === 0;
  return canMeasure ? (0, _getCssDimensions.getCssDimensions)(popup) : sizeBeforeContentChange;
}
function applyAutoSize(popup) {
  popup.style.setProperty(NavigationMenuPopupCssVars.popupWidth, 'auto');
  popup.style.setProperty(NavigationMenuPopupCssVars.popupHeight, 'auto');
}
function clearFixedSizes(popup, positioner) {
  popup.style.removeProperty(NavigationMenuPopupCssVars.popupWidth);
  popup.style.removeProperty(NavigationMenuPopupCssVars.popupHeight);
  positioner.style.removeProperty(NavigationMenuPositionerCssVars.positionerWidth);
  positioner.style.removeProperty(NavigationMenuPositionerCssVars.positionerHeight);
}
function measureWithoutFixedSizes(popup, positioner) {
  clearFixedSizes(popup, positioner);
  return (0, _getCssDimensions.getCssDimensions)(popup);
}