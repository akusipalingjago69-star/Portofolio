'use client';

import * as React from 'react';
import { useToastLabelPart } from "../utils/useToastLabelPart.mjs";

/**
 * A description that describes the toast.
 * Can be used as the default message for the toast when no title is provided.
 * Renders a `<p>` element.
 *
 * Documentation: [Base UI Toast](https://base-ui.com/react/components/toast)
 */
export const ToastDescription = /*#__PURE__*/React.forwardRef(function ToastDescription(componentProps, forwardedRef) {
  return useToastLabelPart(componentProps, forwardedRef, 'p');
});
if (process.env.NODE_ENV !== "production") ToastDescription.displayName = "ToastDescription";