'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';

/** Whether the item is selected. */
export const ListboxItemContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ListboxItemContext.displayName = "ListboxItemContext";
export function useListboxItemContext() {
  const selected = React.useContext(ListboxItemContext);
  if (selected === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(108, "Base UI: ListboxItemContext is missing. ListboxItem parts must be placed within <Listbox.Item>.") : _formatErrorMessage(108));
  }
  return selected;
}