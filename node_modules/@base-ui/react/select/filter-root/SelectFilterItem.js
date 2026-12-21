"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterItem = void 0;
var React = _interopRequireWildcard(require("react"));
var _useMergedRefs = require("@base-ui/utils/useMergedRefs");
var _useFilterDropdownItem = require("../../filter-dropdown/item/useFilterDropdownItem");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _mergeProps = require("../../merge-props");
var _SelectItem = require("../item/SelectItem");
var _jsxRuntime = require("react/jsx-runtime");
function preventDefault(event) {
  event.preventDefault();
}

/**
 * An option of a filterable select. The input holds real focus, so the option is never in the tab
 * order, a press on it must not move focus, and it needs an id for the input's
 * `aria-activedescendant`.
 */
const SelectFilterItem = exports.SelectFilterItem = /*#__PURE__*/React.forwardRef(function SelectFilterItem(props, forwardedRef) {
  const {
    visible,
    ref: filterRef
  } = (0, _useFilterDropdownItem.useFilterDropdownItem)({
    label: props.label,
    children: props.children,
    render: props.render
  });
  const id = (0, _useBaseUiId.useBaseUiId)();
  const ref = (0, _useMergedRefs.useMergedRefs)(forwardedRef, filterRef);
  if (!visible) {
    return null;
  }
  const itemProps = (0, _mergeProps.mergeProps)({
    id,
    tabIndex: -1,
    onMouseDown: preventDefault
  }, props);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectItem.SelectItemPlain, {
    ...itemProps,
    ref: ref
  });
});
if (process.env.NODE_ENV !== "production") SelectFilterItem.displayName = "SelectFilterItem";