"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxList = void 0;
var React = _interopRequireWildcard(require("react"));
var _useForcedRerendering = require("@base-ui/utils/useForcedRerendering");
var _platform = require("@base-ui/utils/platform");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _useRenderElement = require("../../internals/useRenderElement");
var _mergeProps = require("../../merge-props");
var _directionContext = require("../../internals/direction-context");
var _constants = require("../../internals/constants");
var _CompositeList = require("../../internals/composite/list/CompositeList");
var _useTypeahead = require("../../utils/popups/interactions/useTypeahead");
var _ListboxRootContext = require("../root/ListboxRootContext");
var _element = require("../../utils/popups/element");
var _listKeyCommand = require("../utils/listKeyCommand");
var _jsxRuntime = require("react/jsx-runtime");
const KEYS_THAT_KEEP_TYPING = new Set(['Shift', 'CapsLock', 'AltGraph', 'Dead']);

/**
 * A container for the listbox items.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
const ListboxList = exports.ListboxList = /*#__PURE__*/React.forwardRef(function ListboxList(componentProps, forwardedRef) {
  const {
    className,
    render,
    style,
    children,
    ...elementProps
  } = componentProps;
  const store = (0, _ListboxRootContext.useListboxRootContext)();
  const id = store.useState('id');
  const labelId = store.useState('labelId');
  const orientation = store.useState('orientation');
  const disabled = store.useState('disabled');
  const multiple = store.useState('multiple');
  const direction = (0, _directionContext.useDirection)();
  const {
    elementsRef
  } = store.context;
  const matchedItemRef = React.useRef(null);

  // Typeahead, like Select and Menu: keys typed in quick succession build one search, which resets
  // after a pause, and typing the same letter again cycles through the items that start with it.
  const {
    onKeyDown: handleTypeahead,
    isTyping,
    endSession
  } = (0, _useTypeahead.useTypeahead)({
    getLabel: index => store.getLabelAt(index),
    getCount: () => store.getCount(),
    elementsRef,
    getActiveIndex: () => store.state.activeIndex,
    resetMs: _constants.TYPEAHEAD_RESET_MS,
    onMatch(index, event) {
      event.preventDefault();
      matchedItemRef.current = elementsRef.current[index];
      const details = store.navigateToItem(index, event.nativeEvent);
      matchedItemRef.current = null;
      if (!details?.isPropagationAllowed) {
        event.stopPropagation();
      }
    }
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (disabled) {
      endSession();
    }
  }, [disabled, endSession]);
  const setListElement = store.useStateSetter('listElement');
  const state = {
    disabled,
    orientation
  };
  function isTypeaheadKey(event) {
    return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && (event.key !== ' ' || !event.shiftKey && isTyping());
  }
  const defaultProps = {
    id: id ? `${id}-list` : undefined,
    role: 'listbox',
    'aria-labelledby': labelId,
    'aria-multiselectable': multiple ? true : undefined,
    'aria-disabled': disabled || undefined,
    'aria-orientation': orientation,
    // Keep this explicit even when disabled. Browsers can make a scrollable list a tab stop.
    tabIndex: -1,
    onKeyDownCapture(event) {
      // Suppress the item's Space activation before useButton runs. The search itself
      // stays in the bubble phase so item and list handlers can prevent it.
      if (!disabled && event.key === ' ' && isTypeaheadKey(event) && (0, _element.isEventFromCurrentTarget)(event)) {
        event.preventDefault();
      }
    },
    onFocus(event) {
      if (event.target === event.currentTarget) {
        store.focusList();
      }
      // Focus that moves to another item ends the search, even when it comes back to the match.
      if (event.target !== matchedItemRef.current && (0, _element.isEventFromCurrentTarget)(event)) {
        endSession();
      }
    },
    onBlur(event) {
      if (!(0, _element.isEventFromCurrentTarget)(event) || (0, _shadowDom.contains)(event.currentTarget, event.relatedTarget)) {
        return;
      }
      store.context.pointerPressed = false;
      endSession();
      store.leaveList({
        // Focus left the list itself, which no item took it from.
        unhighlight: event.target === event.currentTarget,
        // When the window loses focus, the document keeps its focused element, which gets focus
        // back with the window, so the tab stop stays where it is.
        resetTabStop: !(0, _shadowDom.contains)(event.currentTarget, (0, _shadowDom.activeElement)(event.currentTarget))
      }, event.nativeEvent);
    },
    onClick(event) {
      // A click in the list ends the search, so the next key starts a new one and Space presses
      // the focused item.
      if ((0, _element.isEventFromCurrentTarget)(event)) {
        endSession();
      }
    },
    onPointerDown(event) {
      if ((0, _element.isEventFromCurrentTarget)(event)) {
        store.context.pointerPressed = true;
      }
    },
    onPointerUp(event) {
      if ((0, _element.isEventFromCurrentTarget)(event)) {
        store.context.pointerPressed = false;
      }
    },
    onPointerCancel(event) {
      if ((0, _element.isEventFromCurrentTarget)(event)) {
        store.context.pointerPressed = false;
      }
    }
  };
  const finishPreventedKeyDown = (0, _useStableCallback.useStableCallback)(() => {
    store.context.pointerPressed = false;
    endSession();
  });
  store.useContextCallback('finishPreventedKeyDown', finishPreventedKeyDown);
  function handleKeyDown(event) {
    if (disabled || !(0, _element.isEventFromCurrentTarget)(event)) {
      return;
    }
    store.context.pointerPressed = false;

    // A handler passed to an item or the list can call `preventBaseUIHandler()` to use a key
    // for something else. An item's own button does the same for Enter and Space.
    const prevented = event.baseUIHandlerPrevented === true;
    if (!prevented && isTypeaheadKey(event)) {
      handleTypeahead(event);
    } else if (prevented || !KEYS_THAT_KEEP_TYPING.has(event.key)) {
      endSession();
    }
    const command = (0, _listKeyCommand.resolveListKeyCommand)(event, {
      orientation,
      rtl: direction === 'rtl',
      currentIndex: store.state.activeIndex,
      count: store.getCount(),
      multiple,
      activateOnFocus: store.state.activateOnFocus,
      mac: _platform.platform.os.mac
    });
    if (command && !prevented) {
      event.preventDefault();
      store.runKeyCommand(command, event.nativeEvent);
    }
  }

  // Keeps the tab stop on an item that exists. Runs when the selection or the rendered items
  // change.
  const value = store.useState('value');
  const requestItemSync = (0, _useForcedRerendering.useForcedRerendering)();
  store.useContextCallback('requestItemSync', requestItemSync);
  const syncActiveItem = (0, _useStableCallback.useStableCallback)(map => {
    store.syncRenderedItems(map);
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    syncActiveItem();
  }, [value, syncActiveItem]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    store.flushItemChanges();
  });
  const element = (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: [forwardedRef, setListElement],
    state,
    props: [defaultProps, {
      children
    }, elementProps, otherProps => ({
      ...otherProps,
      onKeyDown(event) {
        (0, _mergeProps.makeEventPreventable)(event);
        otherProps.onKeyDown?.(event);
        handleKeyDown(event);
      }
    })]
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_CompositeList.CompositeList, {
    elementsRef: elementsRef,
    onMapChange: syncActiveItem,
    children: element
  });
});
if (process.env.NODE_ENV !== "production") ListboxList.displayName = "ListboxList";