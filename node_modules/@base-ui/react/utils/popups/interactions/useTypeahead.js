"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useTypeahead = useTypeahead;
var React = _interopRequireWildcard(require("react"));
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _empty = require("@base-ui/utils/empty");
var _listIndex = require("../../../internals/composite/listIndex");
var _event = require("../event");
/**
 * Matches items as the user types. Keys typed in quick succession build one search, which
 * starts from the item after the active one and resets after a pause. Typing the same letter
 * again cycles through the items that start with it.
 */
function useTypeahead(props) {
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
  const onTyping = (0, _useStableCallback.useStableCallback)(onTypingProp);
  const timeout = (0, _useTimeout.useTimeout)();
  const stringRef = React.useRef('');
  const prevIndexRef = React.useRef(-1);
  const matchIndexRef = React.useRef(null);
  const isTyping = (0, _useStableCallback.useStableCallback)(() => stringRef.current !== '');
  const onKeyDown = (0, _useStableCallback.useStableCallback)(event => {
    function getElement(index) {
      return elementsRef?.current[index];
    }
    function isItemAvailable(index) {
      const element = getElement(index);
      if (element && !(0, _listIndex.isElementVisible)(element) || element?.matches(':disabled')) {
        return false;
      }
      // Visibility and native disabled state are handled above; pass an empty
      // element list so `isListIndexDisabled` resolves only the explicit
      // `disabledIndices` (array/predicate) and skips its own fallbacks.
      // Consumers that don't pass `disabledIndices` keep matching every visible
      // item except native disabled elements provided through `elementsRef`.
      return disabledIndices == null || !(0, _listIndex.isListIndexDisabled)(_empty.EMPTY_ARRAY, index, disabledIndices);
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
      (0, _event.stopEvent)(event);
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
      (0, _event.stopEvent)(event);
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
  const endSession = (0, _useStableCallback.useStableCallback)(() => {
    timeout.clear();
    stringRef.current = '';
    prevIndexRef.current = matchIndexRef.current;
    onTyping?.(false);
  });
  const reset = (0, _useStableCallback.useStableCallback)(() => {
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