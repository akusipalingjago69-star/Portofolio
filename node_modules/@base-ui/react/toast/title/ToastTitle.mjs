'use client';

import * as React from 'react';
import { useToastLabelPart } from "../utils/useToastLabelPart.mjs";

/**
 * A title that labels the toast.
 * Renders an `<h2>` element.
 *
 * Documentation: [Base UI Toast](https://base-ui.com/react/components/toast)
 */
export const ToastTitle = /*#__PURE__*/React.forwardRef(function ToastTitle(componentProps, forwardedRef) {
  return useToastLabelPart(componentProps, forwardedRef, 'h2');
});
if (process.env.NODE_ENV !== "production") ToastTitle.displayName = "ToastTitle";