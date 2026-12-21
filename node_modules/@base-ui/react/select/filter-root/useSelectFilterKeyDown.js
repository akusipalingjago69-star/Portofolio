"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useSelectFilterKeyDown = useSelectFilterKeyDown;
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _getFilterKeyAction = require("../../filter-dropdown/utils/getFilterKeyAction");
var _useListNavigation = require("../../utils/popups/interactions/useListNavigation");
var _event = require("../../utils/popups/event");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _dispatchClickWithModifiers = require("../../utils/dispatchClickWithModifiers");
var _SelectRootContext = require("../root/SelectRootContext");
/**
 * Routes keys for a filterable select's input, which holds real focus while the list is
 * navigated with `aria-activedescendant`. Keys reaching the input, and those an option that
 * received real focus from assistive technology hands back, go through here. Navigation runs the
 * select's own `useListNavigation` handler directly.
 */
function useSelectFilterKeyDown(hasValue) {
  const store = (0, _SelectRootContext.useSelectRootContext)();
  return (0, _useStableCallback.useStableCallback)(event => {
    // Like a plain select, ignore keys while the popup animates out with the input still focused.
    if (!store.select('open')) {
      return;
    }
    const activeItem = store.state.highlightedItem;
    const action = (0, _getFilterKeyAction.getFilterKeyAction)(event, {
      orientation: 'vertical',
      rtl: false,
      hasActiveItem: activeItem != null,
      activeItemOpensSubmenu: false,
      hasValue
    });
    switch (action) {
      case 'edit':
        event.stopPropagation();
        // Typing ends pointer modality, so a result change that moves the highlighted option out
        // from under a resting pointer doesn't clear the highlight.
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          store.state.inputProps.onKeyDown?.(event);
        }
        break;
      case 'navigate':
        if ((0, _useListNavigation.isMainOrientationKey)(event.key, 'vertical')) {
          // Keep the same event from reaching the popup's list navigation and moving the virtual
          // cursor a second time.
          event.stopPropagation();
        }
        store.state.inputProps.onKeyDown?.(event);
        break;
      case 'activate':
        event.preventDefault();
        (0, _dispatchClickWithModifiers.dispatchClickWithModifiers)(activeItem, event);
        break;
      case 'block':
        (0, _event.stopEvent)(event);
        break;
      case 'close':
        {
          // Mirror the plain select: Shift+Tab closes the popup and returns focus to the trigger.
          (0, _event.stopEvent)(event);
          const details = (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.focusOut, event.nativeEvent);
          store.setOpen(false, details);
          if (!details.isCanceled) {
            store.state.triggerElement?.focus();
          }
          break;
        }
      default:
        break;
    }
  });
}