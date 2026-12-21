'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
export const MenuRootContext = /*#__PURE__*/React.createContext(undefined);

// The store syncs `disabled` in a layout effect, one commit late. The trigger reads this instead
// so it is enabled before effects in the commit that re-enables the menu try to focus it.
if (process.env.NODE_ENV !== "production") MenuRootContext.displayName = "MenuRootContext";
export const MenuDisabledContext = /*#__PURE__*/React.createContext(false);
if (process.env.NODE_ENV !== "production") MenuDisabledContext.displayName = "MenuDisabledContext";
export function useMenuRootContext(optional) {
  const context = React.useContext(MenuRootContext);
  if (context === undefined && !optional) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(36, "MenuRootContext is missing. Menu parts must be placed within <Menu.Root>.") : _formatErrorMessage(36));
  }
  return context;
}