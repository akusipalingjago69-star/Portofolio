'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
export const SelectRootContext = /*#__PURE__*/React.createContext(undefined);
// When options and a controlled value change together, item reconciliation can run before
// the store syncs and clear the new selection using stale inputs. React context provides
// the current render's value and selection mode. https://github.com/mui/base-ui/issues/5875
if (process.env.NODE_ENV !== "production") SelectRootContext.displayName = "SelectRootContext";
export const SelectSelectionContext = /*#__PURE__*/React.createContext(null);

// The store syncs `disabled` in a layout effect, so the trigger would keep the previous value for
// one commit and stay disabled while effects in the same commit try to focus it.
// https://github.com/mui/base-ui/issues/6464
if (process.env.NODE_ENV !== "production") SelectSelectionContext.displayName = "SelectSelectionContext";
export const SelectDisabledContext = /*#__PURE__*/React.createContext(false);
if (process.env.NODE_ENV !== "production") SelectDisabledContext.displayName = "SelectDisabledContext";
export function useSelectRootContext() {
  const store = React.useContext(SelectRootContext);
  if (store === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(60, "SelectRootContext is missing. Select parts must be placed within <Select.Root>.") : _formatErrorMessage(60));
  }
  return store;
}
export function useSelectSelectionContext() {
  const selection = React.useContext(SelectSelectionContext);
  if (selection === null) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(60, "SelectRootContext is missing. Select parts must be placed within <Select.Root>.") : _formatErrorMessage(60));
  }
  return selection;
}
export function useSelectDisabledContext() {
  return React.useContext(SelectDisabledContext);
}