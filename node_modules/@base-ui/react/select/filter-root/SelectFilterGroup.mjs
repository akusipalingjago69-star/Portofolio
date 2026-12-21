'use client';

import * as React from 'react';
import { useFilterDropdownGroup } from "../../filter-dropdown/group/useFilterDropdownGroup.mjs";
import { FilterDropdownGroupContext } from "../../filter-dropdown/group/FilterDropdownGroupContext.mjs";
import { SelectGroupPlain } from "../group/SelectGroup.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
/**
 * `Select.Group` in a filterable select: hidden, label included, once the query filters out all
 * of its items.
 *
 * @internal
 */
export const SelectFilterGroup = /*#__PURE__*/React.forwardRef(function SelectFilterGroup(props, forwardedRef) {
  const {
    hidden,
    context
  } = useFilterDropdownGroup();
  return /*#__PURE__*/_jsx(FilterDropdownGroupContext.Provider, {
    value: context,
    children: /*#__PURE__*/_jsx(SelectGroupPlain, {
      ...props,
      hidden: hidden || props.hidden || undefined,
      ref: forwardedRef
    })
  });
});
if (process.env.NODE_ENV !== "production") SelectFilterGroup.displayName = "SelectFilterGroup";