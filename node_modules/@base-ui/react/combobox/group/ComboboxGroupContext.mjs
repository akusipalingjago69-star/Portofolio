'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';

/**
 * Registers the id of the group's label.
 */
export const ComboboxGroupContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ComboboxGroupContext.displayName = "ComboboxGroupContext";
export function useComboboxGroupContext() {
  const context = React.useContext(ComboboxGroupContext);
  if (context === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(18, "ComboboxGroupContext is missing. ComboboxGroup parts must be placed within <Combobox.Group>.") : _formatErrorMessage(18));
  }
  return context;
}