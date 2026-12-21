"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.isMacToggleKey = isMacToggleKey;
exports.resolveListKeyCommand = resolveListKeyCommand;
/**
 * Whether a key press is Option+Space on macOS, which toggles the focused item with multiple
 * selection. macOS reserves Ctrl+Space and Cmd+Space, and Option+Space types a non-breaking space,
 * so the physical key is matched.
 */
function isMacToggleKey(key, context) {
  return context.mac && context.multiple !== false && key.altKey && !key.ctrlKey && !key.metaKey && key.code === 'Space';
}

/**
 * Resolves a key press on the list to what it does, following the APG listbox pattern.
 * Returns `null` for keys that the list doesn't handle.
 */
function resolveListKeyCommand(key, context) {
  const {
    currentIndex,
    count,
    multiple,
    mac
  } = context;
  const {
    shiftKey,
    ctrlKey,
    metaKey,
    altKey
  } = key;
  const step = getArrowStep(key.key, context);
  if (!shiftKey && !ctrlKey && !metaKey && !altKey) {
    if (count === 0) {
      return null;
    }
    const fromIndex = currentIndex ?? 0;
    let index;
    if (step !== 0) {
      index = Math.min(Math.max(fromIndex + step, 0), count - 1);
    } else if (key.key === 'Home') {
      index = 0;
    } else if (key.key === 'End') {
      index = count - 1;
    } else {
      return null;
    }
    if (index === fromIndex) {
      return {
        type: 'none'
      };
    }
    return {
      type: 'move',
      index,
      focusOnly: false
    };
  }
  const ctrlOrMeta = ctrlKey || metaKey;
  const shiftArrow = shiftKey && !ctrlOrMeta && !altKey && step !== 0;
  if (!multiple) {
    // The list owns the arrow keys even when they do nothing, so the page doesn't scroll.
    return shiftArrow ? {
      type: 'none'
    } : null;
  }

  // Ctrl+Arrow moves focus without changing the selection. macOS reserves
  // Ctrl+Arrow and uses Cmd+Arrow to jump to the ends, so Option+Arrow does it there.
  const moveWithoutSelecting = mac ? altKey && !ctrlOrMeta : ctrlOrMeta && !altKey;
  if ((multiple === 'opt-in' || context.activateOnFocus) && moveWithoutSelecting && !shiftKey && step !== 0 && currentIndex != null) {
    const index = currentIndex + step;
    return isInList(index, count) ? {
      type: 'move',
      index,
      focusOnly: true
    } : {
      type: 'none'
    };
  }
  if (shiftArrow) {
    const index = (currentIndex ?? -1) + step;
    return currentIndex != null && isInList(index, count) ? {
      type: 'extend',
      index
    } : {
      type: 'none'
    };
  }
  if (ctrlOrMeta && shiftKey && !altKey && (key.key === 'Home' || key.key === 'End')) {
    if (currentIndex == null || count === 0) {
      return {
        type: 'none'
      };
    }
    return key.key === 'Home' ? {
      type: 'selectRange',
      from: 0,
      to: currentIndex,
      focusIndex: 0
    } : {
      type: 'selectRange',
      from: currentIndex,
      to: count - 1,
      focusIndex: count - 1
    };
  }

  // The APG makes deselecting a fully selected list optional. On a layout without Latin letters,
  // the key in the position of A selects everything.
  const selectAllKey = key.key === 'a' || key.key === 'A' || key.code === 'KeyA' && !/^[a-z]$/i.test(key.key);
  if (ctrlOrMeta && !shiftKey && !altKey && selectAllKey) {
    return {
      type: 'selectAll'
    };
  }
  return null;
}

/** `1` for the arrow key that moves forward, `-1` for the one that moves backward, else `0`. */
function getArrowStep(key, context) {
  let forwardKey = 'ArrowDown';
  let backwardKey = 'ArrowUp';
  if (context.orientation === 'horizontal') {
    forwardKey = context.rtl ? 'ArrowLeft' : 'ArrowRight';
    backwardKey = context.rtl ? 'ArrowRight' : 'ArrowLeft';
  }
  if (key === forwardKey) {
    return 1;
  }
  return key === backwardKey ? -1 : 0;
}
function isInList(index, count) {
  return index >= 0 && index < count;
}