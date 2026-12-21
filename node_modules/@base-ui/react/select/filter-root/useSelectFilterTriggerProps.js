"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useSelectFilterTriggerProps = useSelectFilterTriggerProps;
var React = _interopRequireWildcard(require("react"));
var _FilterDropdownRootContext = require("../../filter-dropdown/root/FilterDropdownRootContext");
var _isTypingKey = require("../../filter-dropdown/utils/isTypingKey");
var _event = require("../../utils/popups/event");
var _element = require("../../utils/popups/element");
var _SelectRootContext = require("../root/SelectRootContext");
var _SelectFilterContext = require("./SelectFilterContext");
var _useSelectFilterKeyDown = require("./useSelectFilterKeyDown");
/**
 * The props a filterable select adds to its trigger: screen reader press tracking, and a relay of
 * list navigation and typing on the trigger to the input, which holds real focus while the popup
 * is open. Typing on the closed trigger selects a matching item, as in a plain select.
 * The trigger stays a combobox, but its popup is a dialog holding the input and the list.
 */
function useSelectFilterTriggerProps() {
  const store = (0, _SelectRootContext.useSelectRootContext)();
  const open = store.useState('open');
  const positionerElement = store.useState('positionerElement');
  const {
    focusOwnerRef
  } = (0, _FilterDropdownRootContext.useFilterDropdownRootContext)();
  const {
    virtualPressRef
  } = (0, _SelectFilterContext.useSelectFilterNavigationContext)();
  // The trigger only relays the vertical arrows, which navigate whether or not the input has text.
  const handleInputKeyDown = (0, _useSelectFilterKeyDown.useSelectFilterKeyDown)(false);
  return React.useMemo(() => ({
    'aria-haspopup': 'dialog',
    'aria-controls': open ? (0, _element.getFloatingFocusElement)(positionerElement)?.id : undefined,
    onPointerDown(event) {
      virtualPressRef.current = (0, _event.isVirtualPointerEvent)(event.nativeEvent);
    },
    onKeyDown(event) {
      const focusOwner = focusOwnerRef.current;
      if (!store.select('open') || !focusOwner) {
        return;
      }
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        focusOwner.focus({
          preventScroll: true
        });
        handleInputKeyDown(event);
        event.preventDefault();
        event.preventBaseUIHandler();
      } else if ((0, _isTypingKey.isTypingKey)(event)) {
        focusOwner.focus({
          preventScroll: true
        });
      }
    }
  }), [open, positionerElement, store, focusOwnerRef, virtualPressRef, handleInputKeyDown]);
}