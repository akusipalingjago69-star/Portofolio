'use client';

import * as React from 'react';
import { FilterDropdownInput } from "../../filter-dropdown/input/FilterDropdownInput.mjs";
import { useFilterDropdownValueContext } from "../../filter-dropdown/root/FilterDropdownRootContext.mjs";
import { mergeProps } from "../../merge-props/index.mjs";
import { useSelectFilterPart } from "../filter-root/SelectFilterContext.mjs";
import { useSelectRootContext } from "../root/SelectRootContext.mjs";
import { useSelectFilterKeyDown } from "../filter-root/useSelectFilterKeyDown.mjs";

/**
 * A search field that filters the select items.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders an `<input>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const SelectInput = /*#__PURE__*/React.forwardRef(function SelectInput(componentProps, forwardedRef) {
  useSelectFilterPart('Input');
  const store = useSelectRootContext();
  const value = useFilterDropdownValueContext();
  const {
    onKeyDown,
    ...navigationProps
  } = store.useState('inputProps');
  const activeItemId = store.useState('highlightedItemId');
  const handleKeyDown = useSelectFilterKeyDown(value !== '');
  const inputProps = mergeProps({
    onKeyDown: handleKeyDown
  }, componentProps);
  return /*#__PURE__*/_jsx(FilterDropdownInput, {
    ...inputProps,
    activeItemId: activeItemId,
    navigationProps: navigationProps,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectInput.displayName = "SelectInput";