"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getFilterKeyAction = getFilterKeyAction;
var _useListNavigation = require("../../utils/popups/interactions/useListNavigation");
/**
 * Decides what a key does while the filter input owns the keyboard.
 */
function getFilterKeyAction(event, context) {
  const {
    orientation,
    rtl,
    hasActiveItem,
    activeItemOpensSubmenu,
    hasValue
  } = context;
  const {
    key
  } = event;
  // Enter that commits an IME composition belongs to the input, not the list.
  if (event.which === 229) {
    return 'ignore';
  }
  if (key === 'Tab') {
    return event.shiftKey ? 'close' : 'ignore';
  }
  // Without a highlighted item, Enter must not submit a surrounding form.
  if (key === 'Enter') {
    return hasActiveItem ? 'activate' : 'block';
  }
  const isArrow = key.startsWith('Arrow');
  const isBoundary = key === 'Home' || key === 'End';

  // Modified arrows and boundary keys are text-editing commands (extend the selection, move by
  // word or to a text boundary), like a modified character.
  if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) {
    return isArrow || isBoundary || key.length === 1 ? 'edit' : 'navigate';
  }
  // Space types into a non-empty input, and otherwise acts on the highlighted item.
  if (key === ' ' && !hasValue) {
    return hasActiveItem ? 'activate' : 'block';
  }
  // Characters stay out of parent handlers such as typeahead.
  if (key.length === 1) {
    return 'edit';
  }
  // Home and End move the caret while the input has text, and jump to the ends of the list
  // otherwise once an item is highlighted.
  if (isBoundary) {
    return hasActiveItem && !hasValue ? 'navigate' : 'edit';
  }
  if (!isArrow) {
    return 'navigate';
  }
  if ((0, _useListNavigation.isMainOrientationKey)(key, orientation)) {
    // Left and Right move the caret of a non-empty input while nothing is highlighted.
    return orientation === 'horizontal' && !hasActiveItem && hasValue ? 'edit' : 'navigate';
  }

  // Only the cross-axis arrows are left, and each one either opens or closes a submenu.
  if (orientation === 'vertical' && context.caretAtStart !== undefined) {
    const atBoundary = (0, _useListNavigation.isCrossOrientationOpenKey)(key, orientation, rtl) ? context.caretAtEnd : context.caretAtStart;
    if (hasValue && !atBoundary) {
      return 'edit';
    }
    return activeItemOpensSubmenu ? 'submenu' : 'navigate';
  }

  // A highlighted submenu trigger takes the cross-axis keys to open or close its submenu.
  if (activeItemOpensSubmenu) {
    return 'submenu';
  }
  if (orientation === 'horizontal' && !hasActiveItem) {
    return 'enter-list';
  }
  // Otherwise the cross-axis keys move the caret. On an empty input they fall through so they
  // can still close a submenu.
  return hasValue ? 'edit' : 'navigate';
}