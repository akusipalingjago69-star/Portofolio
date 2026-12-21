"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectEmpty = void 0;
var React = _interopRequireWildcard(require("react"));
var _FilterDropdownEmpty = require("../../filter-dropdown/empty/FilterDropdownEmpty");
var _SelectFilterContext = require("../filter-root/SelectFilterContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * A message shown when the select has no matching items.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */const SelectEmpty = exports.SelectEmpty = /*#__PURE__*/React.forwardRef(function SelectEmpty(props, forwardedRef) {
  (0, _SelectFilterContext.useSelectFilterPart)('Empty');
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_FilterDropdownEmpty.FilterDropdownEmpty, {
    ...props,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectEmpty.displayName = "SelectEmpty";