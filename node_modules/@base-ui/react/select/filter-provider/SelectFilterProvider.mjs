'use client';

import * as React from 'react';
import { SelectFilterRoot } from "../filter-root/SelectFilterRoot.mjs";
import { SelectFilterProviderContext } from "./SelectFilterProviderContext.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
/**
 * Enables filtering for the select it wraps. Add `Select.Input` to the popup and place its items
 * in `Select.List`.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export function SelectFilterProvider(props) {
  const {
    children,
    filter,
    value,
    defaultValue,
    onValueChange,
    autoHighlight,
    locale
  } = props;
  const contextValue = React.useMemo(() => ({
    Root: SelectFilterRoot,
    options: {
      filter,
      value,
      defaultValue,
      onValueChange,
      autoHighlight,
      locale
    }
  }), [filter, value, defaultValue, onValueChange, autoHighlight, locale]);
  return /*#__PURE__*/_jsx(SelectFilterProviderContext.Provider, {
    value: contextValue,
    children: children
  });
}