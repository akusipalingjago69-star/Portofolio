"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useCompositeRoot = useCompositeRoot;
var React = _interopRequireWildcard(require("react"));
var _isElementDisabled = require("@base-ui/utils/isElementDisabled");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useMergedRefs = require("@base-ui/utils/useMergedRefs");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _empty = require("@base-ui/utils/empty");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _owner = require("@base-ui/utils/owner");
var _composite = require("../composite");
var _listIndex = require("../listIndex");
var _constants = require("../constants");
function useCompositeRoot(params) {
  const {
    loopFocus = true,
    orientation = 'both',
    grid,
    onLoop,
    direction,
    highlightedIndex: externalHighlightedIndex,
    onHighlightedIndexChange: externalSetHighlightedIndex,
    rootRef: externalRef,
    enableHomeAndEndKeys,
    stopEventPropagation,
    disabledIndices,
    modifierKeys = _empty.EMPTY_ARRAY
  } = params;
  const [internalHighlightedIndex, internalSetHighlightedIndex] = React.useState(0);
  const rootRef = React.useRef(null);
  const mergedRef = (0, _useMergedRefs.useMergedRefs)(rootRef, externalRef);
  const elementsRef = React.useRef([]);
  const hasSetDefaultIndexRef = React.useRef(false);
  const highlightedElementRef = React.useRef(null);
  const highlightedIndex = externalHighlightedIndex ?? internalHighlightedIndex;
  const onHighlightedIndexChange = (0, _useStableCallback.useStableCallback)((index, shouldScrollIntoView) => {
    highlightedElementRef.current = elementsRef.current[index] ?? null;
    (externalSetHighlightedIndex ?? internalSetHighlightedIndex)(index);
    if (shouldScrollIntoView) {
      const newActiveItem = elementsRef.current[index];
      (0, _composite.scrollIntoViewIfNeeded)(rootRef.current, newActiveItem, direction, orientation);
    }
  });

  // Moves the tab stop to the item that should hold it: the focused item, otherwise the active
  // item, otherwise the highlighted one.
  const syncTabStop = (0, _useStableCallback.useStableCallback)(() => {
    const elements = elementsRef.current;

    // An item removed in this commit stays listed until the list flushes. When it held the tab
    // stop, the flush decides where the tab stop goes.
    if (elements[highlightedIndex]?.isConnected === false) {
      return null;
    }
    const focusedElement = (0, _shadowDom.activeElement)((0, _owner.ownerDocument)(rootRef.current));
    const activeItem = elements.find(compositeElement => compositeElement === focusedElement) ?? elements.find(compositeElement => compositeElement?.hasAttribute(_constants.ACTIVE_COMPOSITE_ITEM)) ?? null;
    const activeIndex = activeItem ? elements.indexOf(activeItem) : -1;
    let nextIndex = activeIndex;

    // A disabled item should not hold the single roving tab stop: a natively disabled
    // element is removed from the tab order, and an aria-disabled one should not be the
    // entry point. Move the tab stop to an enabled item. If every item is disabled, keep
    // it where it is. A focused item keeps the tab stop either way.
    if ((!activeItem || activeItem !== focusedElement) && (0, _composite.isListIndexDisabled)(elements, activeIndex === -1 ? highlightedIndex : activeIndex, disabledIndices)) {
      nextIndex = getFallbackIndex(elements, disabledIndices, -1);
      // No item can take focus while an ancestor hides the composite, so choose the tab stop
      // it needs once shown.
      if (nextIndex === -1) {
        nextIndex = (0, _listIndex.isElementVisible)(rootRef.current) ? activeIndex : getFallbackIndex(elements, disabledIndices, activeIndex, true);
      }
    }
    if (nextIndex !== -1) {
      onHighlightedIndexChange(nextIndex);
    }
    return activeItem;
  });
  const onMapChange = (0, _useStableCallback.useStableCallback)(map => {
    if (map.size === 0) {
      return;
    }

    // An item can take focus before it registers, for example with `autoFocus`. Its focus handler
    // reports index -1 then, so the tab stop moves to it here once the list resolves.
    const focusedElement = (0, _shadowDom.activeElement)((0, _owner.ownerDocument)(rootRef.current));
    if (hasSetDefaultIndexRef.current) {
      const elements = elementsRef.current;
      // Items added or removed around the highlighted one shift its index, so the tab stop would
      // otherwise move to a different item and navigation would resume from the wrong position.
      const nextIndex = elements.indexOf(highlightedElementRef.current);
      const focusedIndex = focusedElement ? elements.indexOf(focusedElement) : -1;
      if (nextIndex === -1 && focusedIndex !== -1) {
        onHighlightedIndexChange(focusedIndex);
      } else if (nextIndex === -1) {
        // A replacement at the same index can keep the tab stop. Otherwise move it to an
        // eligible item so a missing, hidden, or disabled replacement does not take the
        // composite out of the tab order.
        const replacement = elements[highlightedIndex];
        if (!replacement || (0, _composite.isListIndexDisabled)(elements, highlightedIndex, disabledIndices)) {
          onHighlightedIndexChange(getFallbackIndex(elements, disabledIndices));
        } else {
          highlightedElementRef.current = replacement;
        }
      } else if (nextIndex !== highlightedIndex) {
        onHighlightedIndexChange(nextIndex);
      }
      return;
    }
    hasSetDefaultIndexRef.current = true;
    (0, _composite.scrollIntoViewIfNeeded)(rootRef.current, syncTabStop(), direction, orientation);
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    // `disabledIndices` can resolve a render after the initial map population
    // (e.g. Toolbar derives it from item metadata through a state update), so the
    // default tab stop at index 0 may now point at a disabled item, leaving the
    // composite without a reachable tab stop. Re-validate and move it to the first
    // enabled item. Gated on `disabledIndices` being provided so composites that
    // rely on the DOM disabled fallback keep their existing behavior.
    if (disabledIndices == null || externalHighlightedIndex != null || !hasSetDefaultIndexRef.current) {
      return;
    }
    const elements = elementsRef.current;
    if ((0, _composite.isListIndexDisabled)(elements, highlightedIndex, disabledIndices)) {
      const firstEnabledIndex = (0, _composite.findNonDisabledListIndex)(elements, {
        disabledIndices
      });
      if (!(0, _composite.isIndexOutOfListBounds)(elements, firstEnabledIndex)) {
        onHighlightedIndexChange(firstEnabledIndex);
      }
    }
  }, [disabledIndices, externalHighlightedIndex, highlightedIndex, elementsRef, onHighlightedIndexChange]);
  const wrappedOnLoop = (0, _useStableCallback.useStableCallback)((event, prevIndex, nextIndex) => {
    if (!onLoop) {
      return nextIndex;
    }
    return onLoop(event, prevIndex, nextIndex, elementsRef);
  });

  // Stable so that `relayKeyboardEvent` does not invalidate identity-sensitive
  // consumers (the `CompositeRootContext` value and trigger data forwarding).
  const onKeyDown = (0, _useStableCallback.useStableCallback)(event => {
    const isHomeOrEnd = event.key === _composite.HOME || event.key === _composite.END;
    if (!_composite.COMPOSITE_KEYS.has(event.key) || !enableHomeAndEndKeys && isHomeOrEnd) {
      return;
    }
    if (isModifierKeySet(event, modifierKeys)) {
      return;
    }
    const element = rootRef.current;
    if (!element) {
      return;
    }
    const isRtl = direction === 'rtl';
    const horizontalForwardKey = isRtl ? _composite.ARROW_LEFT : _composite.ARROW_RIGHT;
    const horizontalBackwardKey = isRtl ? _composite.ARROW_RIGHT : _composite.ARROW_LEFT;
    const forwardKey = orientation === 'vertical' ? _composite.ARROW_DOWN : horizontalForwardKey;
    const backwardKey = orientation === 'vertical' ? _composite.ARROW_UP : horizontalBackwardKey;
    const target = (0, _shadowDom.getTarget)(event.nativeEvent);
    if (target != null && (0, _composite.isNativeInput)(target) && !(0, _isElementDisabled.isElementDisabled)(target)) {
      const selectionStart = target.selectionStart;
      const selectionEnd = target.selectionEnd;
      const textContent = target.value;
      // return to native textbox behavior when
      // 1 - Shift is held to make a text selection, or if there already is a text selection
      if (selectionStart == null || event.shiftKey || selectionStart !== selectionEnd) {
        return;
      }
      // 2 - arrow-ing forward and not in the last position of the text
      if (event.key !== backwardKey && selectionStart < textContent.length) {
        return;
      }
      // 3 -arrow-ing backward and not in the first position of the text
      if (event.key !== forwardKey && selectionStart > 0) {
        return;
      }
    }
    let nextIndex = highlightedIndex;
    const minIndex = (0, _composite.getMinListIndex)(elementsRef, disabledIndices);
    const maxIndex = (0, _composite.getMaxListIndex)(elementsRef, disabledIndices);
    if (grid) {
      nextIndex = grid({
        disabledIndices,
        elementsRef,
        event,
        highlightedIndex,
        loopFocus,
        maxIndex,
        minIndex,
        onLoop: wrappedOnLoop,
        orientation,
        rtl: isRtl
      });
    }
    const isForwardKey = orientation !== 'vertical' && event.key === horizontalForwardKey || orientation !== 'horizontal' && event.key === _composite.ARROW_DOWN;
    const isBackwardKey = orientation !== 'vertical' && event.key === horizontalBackwardKey || orientation !== 'horizontal' && event.key === _composite.ARROW_UP;
    if (enableHomeAndEndKeys) {
      if (event.key === _composite.HOME) {
        nextIndex = minIndex;
      } else if (event.key === _composite.END) {
        nextIndex = maxIndex;
      }
    }
    if (nextIndex === highlightedIndex && (isForwardKey || isBackwardKey)) {
      if (loopFocus && nextIndex === (isForwardKey ? maxIndex : minIndex)) {
        nextIndex = isForwardKey ? minIndex : maxIndex;
        if (onLoop) {
          nextIndex = onLoop(event, highlightedIndex, nextIndex, elementsRef);
        }
      } else {
        nextIndex = (0, _composite.findNonDisabledListIndex)(elementsRef.current, {
          startingIndex: nextIndex,
          decrement: isBackwardKey,
          disabledIndices
        });
      }
    }
    if (nextIndex !== highlightedIndex && !(0, _composite.isIndexOutOfListBounds)(elementsRef.current, nextIndex)) {
      if (stopEventPropagation) {
        event.stopPropagation();
      }
      if (grid || isHomeOrEnd || isForwardKey || isBackwardKey) {
        event.preventDefault();
      }
      onHighlightedIndexChange(nextIndex, true);

      // Wait for FocusManager `returnFocus` to execute.
      queueMicrotask(() => {
        elementsRef.current[nextIndex]?.focus();
      });
    }
  });

  // Portaled children such as popups still bubble React events up to the root, but they aren't
  // part of the composite. Like other React handlers, this reads React's `event.target` (#4516).
  function isFromOutsideRoot(event) {
    return !(0, _shadowDom.contains)(rootRef.current, event.target);
  }
  const props = {
    [_constants.COMPOSITE_ROOT_ATTRIBUTE]: '',
    ref: mergedRef,
    onFocus(event) {
      if (isFromOutsideRoot(event)) {
        return;
      }
      const target = (0, _shadowDom.getTarget)(event.nativeEvent);
      // A focused item reports its own index, but until it re-renders with the index its list
      // delivered, that index is -1, for example when the item is focused in a mount effect. The
      // tab stop would then be on no item, so the item is resolved from the list instead.
      const focusedIndex = elementsRef.current.indexOf(target);
      if (focusedIndex !== -1) {
        onHighlightedIndexChange(focusedIndex);
      }
      if (target == null || !(0, _composite.isNativeInput)(target)) {
        return;
      }
      target.setSelectionRange(0, target.value.length);
    },
    onKeyDown(event) {
      if (isFromOutsideRoot(event)) {
        return;
      }
      onKeyDown(event);
    }
  };
  return {
    props,
    highlightedIndex,
    onHighlightedIndexChange,
    elementsRef,
    onMapChange,
    relayKeyboardEvent: onKeyDown,
    syncTabStop
  };
}

// Resolves the item that should hold the tab stop: the active item when it can take focus,
// otherwise the first item that can. Falls back to index 0 by default so an all-disabled composite
// keeps the index in range and regains a tab stop as soon as one of its items becomes focusable.
function getFallbackIndex(elements, disabledIndices, defaultIndex = 0, ignoreAncestorVisibility = false) {
  let fallbackIndex = -1;
  for (let index = 0; index < elements.length; index += 1) {
    const element = elements[index];
    if (!element || (0, _composite.isListIndexDisabled)(elements, index, disabledIndices, ignoreAncestorVisibility)) {
      continue;
    }
    if (element.hasAttribute(_constants.ACTIVE_COMPOSITE_ITEM)) {
      return index;
    }
    if (fallbackIndex === -1) {
      fallbackIndex = index;
    }
  }
  return fallbackIndex === -1 ? defaultIndex : fallbackIndex;
}
function isModifierKeySet(event, ignoredModifierKeys) {
  for (const key of _composite.MODIFIER_KEYS) {
    if (ignoredModifierKeys.includes(key)) {
      continue;
    }
    if (event.getModifierState(key)) {
      return true;
    }
  }
  return false;
}