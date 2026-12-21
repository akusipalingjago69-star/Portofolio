'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';

/**
 * Whether the item is selected.
 */
export const ComboboxItemContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ComboboxItemContext.displayName = "ComboboxItemContext";
export function useComboboxItemContext() {
  const context = React.useContext(ComboboxItemContext);
  if (context === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(19, "ComboboxItemContext is missing. ComboboxItem parts must be placed within <Combobox.Item>.") : _formatErrorMessage(19));
  }
  return context;
}