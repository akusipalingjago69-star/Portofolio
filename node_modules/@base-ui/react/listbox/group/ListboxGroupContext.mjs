'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
export const ListboxGroupContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ListboxGroupContext.displayName = "ListboxGroupContext";
export function useListboxGroupContext() {
  const context = React.useContext(ListboxGroupContext);
  if (context === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(107, "Base UI: ListboxGroupContext is missing. ListboxGroup parts must be placed within <Listbox.Group>.") : _formatErrorMessage(107));
  }
  return context;
}