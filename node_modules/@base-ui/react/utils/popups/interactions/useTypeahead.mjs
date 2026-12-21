'use client';

import * as React from 'react';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useTimeout } from '@base-ui/utils/useTimeout';
import { EMPTY_ARRAY } from '@base-ui/utils/empty';
import { isElementVisible, isListIndexDisabled } from "../../../internals/composite/listIndex.mjs";
import { stopEvent } from "../event.mjs";
/**
 * Matches items as the user types. Keys typed in quick succession build one search, which
 * starts from the item after the active one and resets after a pause. Typing the same letter
 * again cycles through the items that start with it.
 */
export function useTypeahead(props) {
  const {
    getLabel,
    getCount,
    elementsRef,
    getActiveIndex,
    onMatch: onMatchProp,
    disabledIndices,
    onTyping: onTypingProp,
    resetMs = 750,
    selectedIndex = null,
    stopTypingKeys = false
  } = props;
  const onTyping = useStableCallback(onTypingProp);
  const timeout = useTimeout();
  const stringRef = React.useRef('');
  const prevIndexRef = React.useRef(-1);
  const matchIndexRef = React.useRef(null);
  const isTyping = useStableCallback(() => stringRef.current !== '');
  const onKeyDown = useStableCallback(event => {
    function getElement(index) {
      return elementsRef?.current[index];
    }
    function isItemAvailable(index) {
      const element = getElement(index);
      if (element && !isElementVisible(element) || element?.matches(':disabled')) {
        return false;
      }
      // Visibility and native disabled state are handled above; pass an empty
      // element list so `isListIndexDisabled` resolves only the explicit
      // `disabledIndices` (array/predicate) and skips its own fallbacks.
      // Consumers that don't pass `disabledIndices` keep matching every visible
      // item except native disabled elements provided through `elementsRef`.
      return disabledIndices == null || !isListIndexDisabled(EMPTY_ARRAY, index, disabledIndices);
    }
    function getMatchingIndex(string, startIndex = 0) {
      const count = getCount();
      if (count === 0) {
        return -1;
      }
      const normalizedStartIndex = (startIndex % count + count) % count;
      const lowerString = string.toLowerCase();
      for (let offset = 0; offset < count; offset += 1) {
        const index = (normalizedStartIndex + offset) % count;
        const text = getLabel(index);
        if (!text?.toLowerCase().startsWith(lowerString) || !isItemAvailable(index)) {
          continue;
        }
        return index;
      }
      return -1;
    }
    if (stringRef.current.length > 0 && event.key === ' ') {
      // Space should continue the in-progress typeahead session.
      stopEvent(event);
      onTyping?.(true);
    }
    if (stringRef.current.length > 0 && stringRef.current[0] !== ' ') {
      if (getMatchingIndex(stringRef.current) === -1 && event.key !== ' ') {
        onTyping?.(false);
      }
    }
    if (
    // Character key.
    event.key.length !== 1 ||
    // Modifier key.
    event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (stopTypingKeys && event.key !== ' ') {
      stopEvent(event);
      onTyping?.(true);
    }

    // Capture whether this is a new typing session before mutating the string.
    const isNewSession = stringRef.current === '';
    if (isNewSession) {
      prevIndexRef.current = selectedIndex ?? getActiveIndex() ?? -1;
    }

    // Cycle on a repeated letter unless the doubled prefix itself matches an available
    // item. For example, "aa" finds Aaron, but Aaron doesn't prevent cycling with "bb".
    if (stringRef.current === event.key && getMatchingIndex(event.key + event.key) === -1) {
      stringRef.current = '';
      prevIndexRef.current = matchIndexRef.current;
    }
    stringRef.current += event.key;
    timeout.start(resetMs, () => {
      stringRef.current = '';
      prevIndexRef.current = matchIndexRef.current;
      onTyping?.(false);
    });

    // Compute the starting index for this search.
    // If this is a new typing session (string is empty), base it on the current
    // selection/active item; otherwise continue from the last matched index.
    const prevIndex = isNewSession ? selectedIndex ?? getActiveIndex() ?? -1 : prevIndexRef.current;
    const startIndex = (prevIndex ?? 0) + 1;
    const index = getMatchingIndex(stringRef.current, startIndex);
    if (index !== -1) {
      onMatchProp?.(index, event);
      matchIndexRef.current = index;
    } else if (event.key !== ' ') {
      stringRef.current = '';
      onTyping?.(false);
    }
  });
  const endSession = useStableCallback(() => {
    timeout.clear();
    stringRef.current = '';
    prevIndexRef.current = matchIndexRef.current;
    onTyping?.(false);
  });
  const reset = useStableCallback(() => {
    timeout.clear();
    matchIndexRef.current = null;
    if (stringRef.current !== '') {
      stringRef.current = '';
      onTyping?.(false);
    }
  });
  return {
    onKeyDown,
    isTyping,
    endSession,
    reset
  };
}