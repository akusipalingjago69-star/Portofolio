'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
export const PasswordFieldRootContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") PasswordFieldRootContext.displayName = "PasswordFieldRootContext";
export function usePasswordFieldRootContext() {
  const context = React.useContext(PasswordFieldRootContext);
  if (context === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(106, "PasswordFieldRootContext is missing. PasswordField parts must be placed within <PasswordField.Root>.") : _formatErrorMessage(106));
  }
  return context;
}