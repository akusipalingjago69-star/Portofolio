'use client';

import * as React from 'react';
import { ownerDocument } from '@base-ui/utils/owner';
import { activeElement, contains, getTarget } from '@base-ui/utils/shadowDom';
import { useMergedRefs } from '@base-ui/utils/useMergedRefs';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { FilterDropdownList } from "../../filter-dropdown/list/FilterDropdownList.mjs";
import { useFilterDropdownItemContext, useFilterDropdownRootContext, useFilterDropdownValueContext } from "../../filter-dropdown/root/FilterDropdownRootContext.mjs";
import { refocusOwner } from "../../filter-dropdown/utils/refocusOwner.mjs";
import { useCompositeListContext } from "../../internals/composite/list/CompositeListContext.mjs";
import { useLabelableContext } from "../../internals/labelable-provider/LabelableContext.mjs";
import { resolveAriaLabelledBy } from "../../utils/resolveAriaLabelledBy.mjs";
import { resolvePopupLabel } from "../../internals/resolvePopupLabel.mjs";
import { styleDisableScrollbar } from "../../utils/styles.mjs";
import { dispatchClickWithModifiers } from "../../utils/dispatchClickWithModifiers.mjs";
import { useSelectRootContext } from "../root/SelectRootContext.mjs";
import { useSelectFilterKeyDown } from "./useSelectFilterKeyDown.mjs";

/**
 * The option list of a filterable select: a listbox inside the popup dialog that holds the
 * input. Keys that land on an option are handed back to the input. A screen reader can focus the
 * list itself, which then navigates in place.
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const SelectFilterList = /*#__PURE__*/React.forwardRef(function SelectFilterList(componentProps, forwardedRef) {
  const store = useSelectRootContext();
  const {
    labelId: fieldLabelId
  } = useLabelableContext();
  const {
    onItemsChange,
    focusOwnerRef
  } = useFilterDropdownRootContext();
  const {
    listRef
  } = useFilterDropdownItemContext();
  const {
    subscribeMapChange
  } = useCompositeListContext();
  const id = store.useState('id');
  const labelId = store.useState('labelId');
  const multiple = store.useState('multiple');
  const readOnly = store.useState('readOnly');
  const hasScrollArrows = store.useState('hasScrollArrows');
  const openMethod = store.useState('openMethod');
  const setListElement = store.useStateSetter('listElement');
  const highlightedItemId = store.useState('highlightedItemId');
  const [listFocused, setListFocused] = React.useState(false);
  const value = useFilterDropdownValueContext();
  const handleInputKeyDown = useSelectFilterKeyDown(value !== '');
  const handleKeyDown = useStableCallback(event => {
    const owner = focusOwnerRef.current;
    if (owner == null || activeElement(ownerDocument(owner)) === owner || !contains(event.currentTarget, getTarget(event.nativeEvent)) ||
    // An option that already acted on the key keeps it.
    event.defaultPrevented) {
      return;
    }

    // Safari VoiceOver focuses the list as its cursor moves onto it, and only reads the options
    // through the focused list's `aria-activedescendant`. Navigate in place there, like a
    // standalone listbox, until the highlight steps back out to the input.
    if (getTarget(event.nativeEvent) === event.currentTarget) {
      const {
        key
      } = event;
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
        event.stopPropagation();
        store.state.inputProps.onKeyDown?.(event);
        if (store.state.activeIndex === null) {
          refocusOwner(owner);
        }
        return;
      }
      const activeItem = store.state.highlightedItem;
      if ((key === 'Enter' || key === ' ') && activeItem) {
        event.preventDefault();
        dispatchClickWithModifiers(activeItem, event);
        return;
      }
    }

    // Real focus can land inside the list while the input still owns the keyboard: a scrollbar
    // press focuses the list itself, and a screen reader following `aria-activedescendant`
    // focuses the highlighted option. Hand focus back and route the key as the input would; a
    // typing key's default action follows the moved focus into the input.
    refocusOwner(owner);
    handleInputKeyDown(event);
  });

  // `null` distinguishes the initial registration from a list emptied by filtering.
  const previousItemsRef = React.useRef(null);
  const handleItemMapChange = useStableCallback(() => {
    const items = [...listRef.current];
    const previousItems = previousItemsRef.current;
    const changed = previousItems === null || previousItems.length !== items.length || items.some((item, index) => item !== previousItems[index]);
    if (!changed) {
      return;
    }
    previousItemsRef.current = items;
    if (previousItems !== null) {
      // A positional highlight must not silently move to another option when live items are
      // inserted, removed, or reordered.
      onItemsChange(previousItems);
      // The list's scroll range changed with its content.
      const listElement = store.state.listElement;
      if (listElement) {
        store.context.handleScrollArrowVisibility(listElement);
      }
    }
  });
  useIsoLayoutEffect(() => {
    return subscribeMapChange(handleItemMapChange);
  }, [subscribeMapChange, handleItemMapChange]);
  const ariaLabelledBy = resolvePopupLabel(componentProps, null, resolveAriaLabelledBy(fieldLabelId, labelId) ?? null);
  const internalProps = {
    role: 'listbox',
    'aria-multiselectable': multiple || undefined,
    'aria-readonly': readOnly || undefined,
    'aria-labelledby': ariaLabelledBy,
    'aria-activedescendant': listFocused ? highlightedItemId : undefined,
    onKeyDown: handleKeyDown,
    onFocus(event) {
      if (getTarget(event.nativeEvent) === event.currentTarget) {
        setListFocused(true);
      }
    },
    onBlur(event) {
      if (getTarget(event.nativeEvent) === event.currentTarget) {
        setListFocused(false);
      }
    },
    onScroll(event) {
      store.context.scrollHandlerRef.current?.(event.currentTarget);
    },
    className: hasScrollArrows && openMethod !== 'touch' ? styleDisableScrollbar.className : undefined
  };
  const ref = useMergedRefs(forwardedRef, setListElement);
  return /*#__PURE__*/_jsx(FilterDropdownList
  // The list's id is resolved with the rendered element's, which the input's
  // `aria-controls` follows.
  , {
    id: id === undefined ? undefined : `${id}-list`,
    ...componentProps,
    internalProps: internalProps,
    ref: ref
  });
});
if (process.env.NODE_ENV !== "production") SelectFilterList.displayName = "SelectFilterList";