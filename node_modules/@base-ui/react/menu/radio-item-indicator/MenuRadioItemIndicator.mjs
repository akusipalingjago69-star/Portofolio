'use client';

import * as React from 'react';
import { useMenuRadioItemContext } from "../radio-item/MenuRadioItemContext.mjs";
import { useMenuItemIndicator } from "../utils/useMenuItemIndicator.mjs";

/**
 * Indicates whether the radio item is selected.
 * Renders a `<span>` element.
 *
 * Documentation: [Base UI Menu](https://base-ui.com/react/components/menu)
 */
export const MenuRadioItemIndicator = /*#__PURE__*/React.forwardRef(function MenuRadioItemIndicator(componentProps, forwardedRef) {
  return useMenuItemIndicator(componentProps, forwardedRef, useMenuRadioItemContext());
});
if (process.env.NODE_ENV !== "production") MenuRadioItemIndicator.displayName = "MenuRadioItemIndicator";