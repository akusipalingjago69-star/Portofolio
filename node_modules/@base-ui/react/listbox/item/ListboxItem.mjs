'use client';

import * as React from 'react';
import { platform } from '@base-ui/utils/platform';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useRefWithInit } from '@base-ui/utils/useRefWithInit';
import { contains } from '@base-ui/utils/shadowDom';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { useButton } from "../../internals/use-button/index.mjs";
import { useCompositeListItem } from "../../internals/composite/list/useCompositeListItem.mjs";
import { isEventFromCurrentTarget } from "../../utils/popups/element.mjs";
import { isMacToggleKey } from "../utils/listKeyCommand.mjs";
import { useListboxRootContext } from "../root/ListboxRootContext.mjs";
import { ListboxItemContext } from "./ListboxItemContext.mjs";

/**
 * An individual option in the listbox.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const ListboxItem = /*#__PURE__*/React.memo(/*#__PURE__*/React.forwardRef(function ListboxItem(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    value: itemValue,
    label,
    disabled: disabledProp,
    nativeButton = false,
    ...elementProps
  } = componentProps;
  const store = useListboxRootContext();

  // Registered along with the item's position, so that the list reads the value, label and
  // disabled state of every rendered item at the moment their positions change.
  const ownDisabled = disabledProp ?? false;
  const metadata = useRefWithInit(() => ({
    value: itemValue,
    disabled: ownDisabled,
    label
  })).current;
  const listItem = useCompositeListItem({
    guess: true,
    metadata
  });
  const rootDisabled = store.useState('disabled');
  const active = store.useState('isActive', listItem.index);
  const highlighted = store.useState('isHighlighted', listItem.index);
  const selected = store.useState('isSelected', itemValue);
  const index = listItem.index;
  const hasRegistered = index !== -1;
  const disabled = rootDisabled || ownDisabled;
  const itemRef = React.useRef(null);
  useIsoLayoutEffect(() => {
    const affectsTabStop = !Object.is(metadata.value, itemValue) || metadata.disabled !== ownDisabled;
    if (!affectsTabStop && metadata.label === label) {
      return;
    }
    metadata.value = itemValue;
    metadata.disabled = ownDisabled;
    metadata.label = label;
    if (hasRegistered) {
      store.itemPropsChanged(index, metadata, affectsTabStop);
    }
  }, [hasRegistered, index, itemValue, ownDisabled, label, metadata, store]);

  // The list holds focus for an item that stopped rendering. When this is that item, rendered
  // again, it takes focus back.
  useIsoLayoutEffect(() => {
    if (hasRegistered) {
      store.itemMounted(itemRef.current, itemValue);
    }
  }, [hasRegistered, index, itemValue, store]);

  // The list takes focus in place of a focused item that stops rendering, so focus stays in
  // the list, and gives it back once the item renders again, or to another item when it's gone.
  useIsoLayoutEffect(() => {
    const element = itemRef.current;
    return () => {
      // The item's value when it stops rendering, not when the effect ran.
      store.itemUnmounting(element, metadata.value);
    };
  }, [metadata, store]);
  const state = {
    disabled,
    selected,
    highlighted
  };

  // Whether the key being held is a repeat of Space or Enter.
  const repeatedPressRef = React.useRef(false);
  const {
    getButtonProps,
    buttonRef
  } = useButton({
    disabled,
    focusableWhenDisabled: true,
    disabledKeys: 'activation',
    native: nativeButton,
    composite: true
  });
  function handleItemKeyDown(event) {
    // The item's button doesn't press it on Option+Space, so it's handled here.
    if (isMacToggleKey(event, {
      multiple: store.state.multiple,
      mac: platform.os.mac
    })) {
      event.preventDefault();
      event.preventBaseUIHandler();
      // Holding the key presses the item once, not on every repeat.
      if (!event.repeat) {
        store.pressItem(index, {
          shiftKey: event.shiftKey,
          ctrlKey: true
        }, event.nativeEvent);
      }
    }
  }
  const defaultProps = {
    role: 'option',
    'aria-selected': selected,
    tabIndex: active && !rootDisabled ? 0 : -1,
    onFocus(event) {
      // Track DOM focus even while disabled, so the tab stop is correct on re-enable.
      if (isEventFromCurrentTarget(event)) {
        store.focusItem(index, itemValue, event.nativeEvent);
      }
    },
    onBlur(event) {
      if (!isEventFromCurrentTarget(event)) {
        return;
      }
      // The key's release goes to whatever has focus next, so the repeat ends here.
      repeatedPressRef.current = false;
      // Moving focus to another item keeps the highlight; it moves with focus instead. So does
      // the list holding focus for an item that stopped rendering.
      const listElement = store.state.listElement;
      const nextTarget = event.relatedTarget;
      if (contains(listElement, nextTarget) && (nextTarget !== listElement || store.isHoldingFocus())) {
        return;
      }
      store.unhighlightItem(event.nativeEvent);
    },
    onKeyDownCapture(event) {
      if (!isEventFromCurrentTarget(event)) {
        return;
      }
      // Holding Space or Enter presses the item once, not on every repeat of the key.
      repeatedPressRef.current = event.repeat && (event.key === ' ' || event.code === 'Space' || event.key === 'Enter');
      // A disabled item's button ignores key presses, so they're handled here.
      if (ownDisabled && !rootDisabled) {
        handleItemKeyDown(event);
      }
    },
    onKeyDown(event) {
      if (isEventFromCurrentTarget(event)) {
        handleItemKeyDown(event);
      }
    },
    onKeyUp(event) {
      if (isEventFromCurrentTarget(event)) {
        repeatedPressRef.current = false;
      }
    },
    // Handled while capturing, since a disabled item's button ignores presses.
    onMouseDownCapture(event) {
      // A press with a modifier selects items, so it doesn't also select the text between them.
      // Preventing that also keeps the press from moving focus, so the item takes it.
      if (!rootDisabled && event.button === 0 && store.state.multiple !== false && (event.shiftKey || event.ctrlKey || event.metaKey) && isEventFromCurrentTarget(event)) {
        event.preventDefault();
        itemRef.current?.focus({
          preventScroll: true,
          focusVisible: false
        });
      }
    },
    onClick(event) {
      if (!isEventFromCurrentTarget(event)) {
        return;
      }
      if (repeatedPressRef.current) {
        return;
      }
      store.pressItem(index, {
        shiftKey: event.shiftKey,
        ctrlKey: event.ctrlKey || event.metaKey
      }, event.nativeEvent);
    }
  };
  const element = useRenderElement('div', componentProps, {
    ref: [buttonRef, forwardedRef, listItem.ref, itemRef],
    state,
    props: [defaultProps, elementProps, getButtonProps, otherProps => ({
      ...otherProps,
      onKeyDown(event) {
        otherProps.onKeyDown?.(event);
        if (!rootDisabled && event.baseUIHandlerPrevented && isEventFromCurrentTarget(event)) {
          store.context.finishPreventedKeyDown();
        }
      }
    })]
  });
  return /*#__PURE__*/_jsx(ListboxItemContext.Provider, {
    value: selected,
    children: element
  });
}));
if (process.env.NODE_ENV !== "production") ListboxItem.displayName = "ListboxItem";