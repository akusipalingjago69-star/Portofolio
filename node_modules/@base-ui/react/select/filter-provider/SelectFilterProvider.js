"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterProvider = SelectFilterProvider;
var React = _interopRequireWildcard(require("react"));
var _SelectFilterRoot = require("../filter-root/SelectFilterRoot");
var _SelectFilterProviderContext = require("./SelectFilterProviderContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Enables filtering for the select it wraps. Add `Select.Input` to the popup and place its items
 * in `Select.List`.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
function SelectFilterProvider(props) {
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
    Root: _SelectFilterRoot.SelectFilterRoot,
    options: {
      filter,
      value,
      defaultValue,
      onValueChange,
      autoHighlight,
      locale
    }
  }), [filter, value, defaultValue, onValueChange, autoHighlight, locale]);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectFilterProviderContext.SelectFilterProviderContext.Provider, {
    value: contextValue,
    children: children
  });
}