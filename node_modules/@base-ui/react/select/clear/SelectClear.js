"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectClear = void 0;
var React = _interopRequireWildcard(require("react"));
var _FilterDropdownClear = require("../../filter-dropdown/clear/FilterDropdownClear");
var _SelectFilterContext = require("../filter-root/SelectFilterContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * A button that clears the input text, not the selected value.
 * It's hidden from assistive technology and isn't focusable.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders a `<button>` element when the input has text.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */const SelectClear = exports.SelectClear = /*#__PURE__*/React.forwardRef(function SelectClear(props, forwardedRef) {
  (0, _SelectFilterContext.useSelectFilterPart)('Clear');
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_FilterDropdownClear.FilterDropdownClear, {
    ...props,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectClear.displayName = "SelectClear";