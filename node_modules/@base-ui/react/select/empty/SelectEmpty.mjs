'use client';

import * as React from 'react';
import { FilterDropdownEmpty } from "../../filter-dropdown/empty/FilterDropdownEmpty.mjs";
import { useSelectFilterPart } from "../filter-root/SelectFilterContext.mjs";

/**
 * A message shown when the select has no matching items.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const SelectEmpty = /*#__PURE__*/React.forwardRef(function SelectEmpty(props, forwardedRef) {
  useSelectFilterPart('Empty');
  return /*#__PURE__*/_jsx(FilterDropdownEmpty, {
    ...props,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectEmpty.displayName = "SelectEmpty";