'use client';

import * as React from 'react';
import { useMergedRefs } from '@base-ui/utils/useMergedRefs';
import { useFilterDropdownItem } from "../../filter-dropdown/item/useFilterDropdownItem.mjs";
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { mergeProps } from "../../merge-props/index.mjs";
import { SelectItemPlain } from "../item/SelectItem.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
function preventDefault(event) {
  event.preventDefault();
}

/**
 * An option of a filterable select. The input holds real focus, so the option is never in the tab
 * order, a press on it must not move focus, and it needs an id for the input's
 * `aria-activedescendant`.
 */
export const SelectFilterItem = /*#__PURE__*/React.forwardRef(function SelectFilterItem(props, forwardedRef) {
  const {
    visible,
    ref: filterRef
  } = useFilterDropdownItem({
    label: props.label,
    children: props.children,
    render: props.render
  });
  const id = useBaseUiId();
  const ref = useMergedRefs(forwardedRef, filterRef);
  if (!visible) {
    return null;
  }
  const itemProps = mergeProps({
    id,
    tabIndex: -1,
    onMouseDown: preventDefault
  }, props);
  return /*#__PURE__*/_jsx(SelectItemPlain, {
    ...itemProps,
    ref: ref
  });
});
if (process.env.NODE_ENV !== "production") SelectFilterItem.displayName = "SelectFilterItem";