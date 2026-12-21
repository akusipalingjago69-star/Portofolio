"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectInput = void 0;
var React = _interopRequireWildcard(require("react"));
var _FilterDropdownInput = require("../../filter-dropdown/input/FilterDropdownInput");
var _FilterDropdownRootContext = require("../../filter-dropdown/root/FilterDropdownRootContext");
var _mergeProps = require("../../merge-props");
var _SelectFilterContext = require("../filter-root/SelectFilterContext");
var _SelectRootContext = require("../root/SelectRootContext");
var _useSelectFilterKeyDown = require("../filter-root/useSelectFilterKeyDown");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * A search field that filters the select items.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders an `<input>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */const SelectInput = exports.SelectInput = /*#__PURE__*/React.forwardRef(function SelectInput(componentProps, forwardedRef) {
  (0, _SelectFilterContext.useSelectFilterPart)('Input');
  const store = (0, _SelectRootContext.useSelectRootContext)();
  const value = (0, _FilterDropdownRootContext.useFilterDropdownValueContext)();
  const {
    onKeyDown,
    ...navigationProps
  } = store.useState('inputProps');
  const activeItemId = store.useState('highlightedItemId');
  const handleKeyDown = (0, _useSelectFilterKeyDown.useSelectFilterKeyDown)(value !== '');
  const inputProps = (0, _mergeProps.mergeProps)({
    onKeyDown: handleKeyDown
  }, componentProps);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_FilterDropdownInput.FilterDropdownInput, {
    ...inputProps,
    activeItemId: activeItemId,
    navigationProps: navigationProps,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectInput.displayName = "SelectInput";