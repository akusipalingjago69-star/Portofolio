'use client';

import * as React from 'react';
import { useForcedRerendering } from '@base-ui/utils/useForcedRerendering';
import { platform } from '@base-ui/utils/platform';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { activeElement, contains } from '@base-ui/utils/shadowDom';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { makeEventPreventable } from "../../merge-props/index.mjs";
import { useDirection } from "../../internals/direction-context/index.mjs";
import { TYPEAHEAD_RESET_MS } from "../../internals/constants.mjs";
import { CompositeList } from "../../internals/composite/list/CompositeList.mjs";
import { useTypeahead } from "../../utils/popups/interactions/useTypeahead.mjs";
import { useListboxRootContext } from "../root/ListboxRootContext.mjs";
import { isEventFromCurrentTarget } from "../../utils/popups/element.mjs";
import { resolveListKeyCommand } from "../utils/listKeyCommand.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
const KEYS_THAT_KEEP_TYPING = new Set(['Shift', 'CapsLock', 'AltGraph', 'Dead']);

/**
 * A container for the listbox items.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export const ListboxList = /*#__PURE__*/React.forwardRef(function ListboxList(componentProps, forwardedRef) {
  const {
    className,
    render,
    style,
    children,
    ...elementProps
  } = componentProps;
  const store = useListboxRootContext();
  const id = store.useState('id');
  const labelId = store.useState('labelId');
  const orientation = store.useState('orientation');
  const disabled = store.useState('disabled');
  const multiple = store.useState('multiple');
  const direction = useDirection();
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
  } = useTypeahead({
    getLabel: index => store.getLabelAt(index),
    getCount: () => store.getCount(),
    elementsRef,
    getActiveIndex: () => store.state.activeIndex,
    resetMs: TYPEAHEAD_RESET_MS,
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
  useIsoLayoutEffect(() => {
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
      if (!disabled && event.key === ' ' && isTypeaheadKey(event) && isEventFromCurrentTarget(event)) {
        event.preventDefault();
      }
    },
    onFocus(event) {
      if (event.target === event.currentTarget) {
        store.focusList();
      }
      // Focus that moves to another item ends the search, even when it comes back to the match.
      if (event.target !== matchedItemRef.current && isEventFromCurrentTarget(event)) {
        endSession();
      }
    },
    onBlur(event) {
      if (!isEventFromCurrentTarget(event) || contains(event.currentTarget, event.relatedTarget)) {
        return;
      }
      store.context.pointerPressed = false;
      endSession();
      store.leaveList({
        // Focus left the list itself, which no item took it from.
        unhighlight: event.target === event.currentTarget,
        // When the window loses focus, the document keeps its focused element, which gets focus
        // back with the window, so the tab stop stays where it is.
        resetTabStop: !contains(event.currentTarget, activeElement(event.currentTarget))
      }, event.nativeEvent);
    },
    onClick(event) {
      // A click in the list ends the search, so the next key starts a new one and Space presses
      // the focused item.
      if (isEventFromCurrentTarget(event)) {
        endSession();
      }
    },
    onPointerDown(event) {
      if (isEventFromCurrentTarget(event)) {
        store.context.pointerPressed = true;
      }
    },
    onPointerUp(event) {
      if (isEventFromCurrentTarget(event)) {
        store.context.pointerPressed = false;
      }
    },
    onPointerCancel(event) {
      if (isEventFromCurrentTarget(event)) {
        store.context.pointerPressed = false;
      }
    }
  };
  const finishPreventedKeyDown = useStableCallback(() => {
    store.context.pointerPressed = false;
    endSession();
  });
  store.useContextCallback('finishPreventedKeyDown', finishPreventedKeyDown);
  function handleKeyDown(event) {
    if (disabled || !isEventFromCurrentTarget(event)) {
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
    const command = resolveListKeyCommand(event, {
      orientation,
      rtl: direction === 'rtl',
      currentIndex: store.state.activeIndex,
      count: store.getCount(),
      multiple,
      activateOnFocus: store.state.activateOnFocus,
      mac: platform.os.mac
    });
    if (command && !prevented) {
      event.preventDefault();
      store.runKeyCommand(command, event.nativeEvent);
    }
  }

  // Keeps the tab stop on an item that exists. Runs when the selection or the rendered items
  // change.
  const value = store.useState('value');
  const requestItemSync = useForcedRerendering();
  store.useContextCallback('requestItemSync', requestItemSync);
  const syncActiveItem = useStableCallback(map => {
    store.syncRenderedItems(map);
  });
  useIsoLayoutEffect(() => {
    syncActiveItem();
  }, [value, syncActiveItem]);
  useIsoLayoutEffect(() => {
    store.flushItemChanges();
  });
  const element = useRenderElement('div', componentProps, {
    ref: [forwardedRef, setListElement],
    state,
    props: [defaultProps, {
      children
    }, elementProps, otherProps => ({
      ...otherProps,
      onKeyDown(event) {
        makeEventPreventable(event);
        otherProps.onKeyDown?.(event);
        handleKeyDown(event);
      }
    })]
  });
  return /*#__PURE__*/_jsx(CompositeList, {
    elementsRef: elementsRef,
    onMapChange: syncActiveItem,
    children: element
  });
});
if (process.env.NODE_ENV !== "production") ListboxList.displayName = "ListboxList";