'use client';

import { SelectRootInternal } from "../root/SelectRoot.mjs";
import { SelectFilterProviderContext } from "../filter-provider/SelectFilterProviderContext.mjs";
import { SelectFilterDropdown } from "./SelectFilterDropdown.mjs";

/**
 * The filterable implementation of `Select.Root`, rendered in its place when the root sits inside
 * `Select.FilterProvider`. Reached through the provider only, so a plain select never bundles it.
 *
 * @internal
 */
import { jsx as _jsx } from "react/jsx-runtime";
export function SelectFilterRoot(props) {
  const {
    children,
    filterOptions,
    ...otherProps
  } = props;
  const {
    autoHighlight = false
  } = filterOptions;
  return (
    /*#__PURE__*/
    // The root consumes its provider so a plain select nested inside doesn't inherit it.
    _jsx(SelectFilterProviderContext.Provider, {
      value: null,
      children: /*#__PURE__*/_jsx(SelectRootInternal, {
        ...otherProps,
        filterable: true,
        allowEscape: !autoHighlight,
        resetOnPointerLeave: autoHighlight !== 'always',
        children: /*#__PURE__*/_jsx(SelectFilterDropdown, {
          ...filterOptions,
          children: children
        })
      })
    })
  );
}