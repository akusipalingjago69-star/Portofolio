'use client';

import * as React from 'react';
import { ItemIndicator } from "../../utils/ItemIndicator.mjs";
import { useListboxItemContext } from "../item/ListboxItemContext.mjs";

/**
 * Indicates whether the listbox item is selected.
 * Renders a `<span>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const ListboxItemIndicator = /*#__PURE__*/React.forwardRef(function ListboxItemIndicator(componentProps, forwardedRef) {
  const selected = useListboxItemContext();
  const shouldRender = componentProps.keepMounted || selected;
  if (!shouldRender) {
    return null;
  }
  return /*#__PURE__*/_jsx(ItemIndicator, {
    ...componentProps,
    selected: selected,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") ListboxItemIndicator.displayName = "ListboxItemIndicator";