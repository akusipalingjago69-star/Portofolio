'use client';

import * as React from 'react';
import { FilterDropdownClear } from "../../filter-dropdown/clear/FilterDropdownClear.mjs";
import { useSelectFilterPart } from "../filter-root/SelectFilterContext.mjs";

/**
 * A button that clears the input text, not the selected value.
 * It's hidden from assistive technology and isn't focusable.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders a `<button>` element when the input has text.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const SelectClear = /*#__PURE__*/React.forwardRef(function SelectClear(props, forwardedRef) {
  useSelectFilterPart('Clear');
  return /*#__PURE__*/_jsx(FilterDropdownClear, {
    ...props,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectClear.displayName = "SelectClear";