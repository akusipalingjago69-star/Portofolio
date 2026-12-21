"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterRoot = SelectFilterRoot;
var _SelectRoot = require("../root/SelectRoot");
var _SelectFilterProviderContext = require("../filter-provider/SelectFilterProviderContext");
var _SelectFilterDropdown = require("./SelectFilterDropdown");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * The filterable implementation of `Select.Root`, rendered in its place when the root sits inside
 * `Select.FilterProvider`. Reached through the provider only, so a plain select never bundles it.
 *
 * @internal
 */function SelectFilterRoot(props) {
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
    (0, _jsxRuntime.jsx)(_SelectFilterProviderContext.SelectFilterProviderContext.Provider, {
      value: null,
      children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectRoot.SelectRootInternal, {
        ...otherProps,
        filterable: true,
        allowEscape: !autoHighlight,
        resetOnPointerLeave: autoHighlight !== 'always',
        children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectFilterDropdown.SelectFilterDropdown, {
          ...filterOptions,
          children: children
        })
      })
    })
  );
}