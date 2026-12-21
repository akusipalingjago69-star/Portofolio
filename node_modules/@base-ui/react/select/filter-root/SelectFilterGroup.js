"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterGroup = void 0;
var React = _interopRequireWildcard(require("react"));
var _useFilterDropdownGroup = require("../../filter-dropdown/group/useFilterDropdownGroup");
var _FilterDropdownGroupContext = require("../../filter-dropdown/group/FilterDropdownGroupContext");
var _SelectGroup = require("../group/SelectGroup");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * `Select.Group` in a filterable select: hidden, label included, once the query filters out all
 * of its items.
 *
 * @internal
 */
const SelectFilterGroup = exports.SelectFilterGroup = /*#__PURE__*/React.forwardRef(function SelectFilterGroup(props, forwardedRef) {
  const {
    hidden,
    context
  } = (0, _useFilterDropdownGroup.useFilterDropdownGroup)();
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_FilterDropdownGroupContext.FilterDropdownGroupContext.Provider, {
    value: context,
    children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectGroup.SelectGroupPlain, {
      ...props,
      hidden: hidden || props.hidden || undefined,
      ref: forwardedRef
    })
  });
});
if (process.env.NODE_ENV !== "production") SelectFilterGroup.displayName = "SelectFilterGroup";