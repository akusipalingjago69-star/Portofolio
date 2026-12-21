'use client';

import * as React from 'react';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { useComboboxRootContext } from "../root/ComboboxRootContext.mjs";
import { useComboboxChipContext } from "../chip/ComboboxChipContext.mjs";
import { useButton } from "../../internals/use-button/index.mjs";
import { stopEvent } from "../../utils/popups/event.mjs";
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { getHighlightReason } from "../../utils/getHighlightReason.mjs";
import { findItemIndex } from "../../internals/itemEquality.mjs";

/**
 * A button to remove a chip.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Combobox](https://base-ui.com/react/components/combobox)
 */
export const ComboboxChipRemove = /*#__PURE__*/React.forwardRef(function ComboboxChipRemove(componentProps, forwardedRef) {
  const {
    render,
    className,
    disabled: disabledProp = false,
    nativeButton = true,
    style,
    ...elementProps
  } = componentProps;
  const store = useComboboxRootContext();
  const index = useComboboxChipContext();
  const comboboxDisabled = store.useState('disabled');
  const readOnly = store.useState('readOnly');
  const selectedValue = store.useState('selectedValue');
  const isItemEqualToValue = store.useState('isItemEqualToValue');
  const disabled = comboboxDisabled || disabledProp;
  const {
    buttonRef,
    getButtonProps
  } = useButton({
    native: nativeButton,
    disabled: disabled || readOnly,
    focusableWhenDisabled: true
  });
  const state = {
    disabled
  };
  function removeChip(event) {
    const nativeEvent = event.nativeEvent;
    const eventDetails = createChangeEventDetails(REASONS.chipRemovePress, nativeEvent);
    const activeIndex = store.state.activeIndex;

    // Clear the highlight if it's on the removed item. An item that is filtered out of the
    // visible list isn't found, and can't be the highlighted one.
    if (activeIndex != null) {
      const removedIndex = findItemIndex(store.context.valuesRef.current, selectedValue[index], isItemEqualToValue);
      if (removedIndex !== -1 && activeIndex === removedIndex) {
        store.context.setIndices({
          activeIndex: null,
          type: getHighlightReason(nativeEvent),
          event: nativeEvent
        });
      }
    }
    store.context.setSelectedValue(selectedValue.filter((_, i) => i !== index), eventDetails);
    store.context.inputRef.current?.focus();
    return eventDetails;
  }
  const element = useRenderElement('button', componentProps, {
    ref: [forwardedRef, buttonRef],
    state,
    props: [{
      tabIndex: -1,
      onMouseDown(event) {
        event.preventDefault();
      },
      onClick(event) {
        const eventDetails = removeChip(event);
        if (!eventDetails.isPropagationAllowed) {
          event.stopPropagation();
        }
      },
      onKeyDown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
          const eventDetails = removeChip(event);
          if (!eventDetails.isPropagationAllowed) {
            stopEvent(event);
          }
        }
      }
    }, elementProps, getButtonProps]
  });
  return element;
});
if (process.env.NODE_ENV !== "production") ComboboxChipRemove.displayName = "ComboboxChipRemove";