'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
export const ListboxRootContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ListboxRootContext.displayName = "ListboxRootContext";
export function useListboxRootContext() {
  const store = React.useContext(ListboxRootContext);
  if (store === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(109, "Base UI: ListboxRootContext is missing. Listbox parts must be placed within <Listbox.Root>.") : _formatErrorMessage(109));
  }
  return store;
}