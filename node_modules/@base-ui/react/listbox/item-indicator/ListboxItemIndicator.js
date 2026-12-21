"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxItemIndicator = void 0;
var React = _interopRequireWildcard(require("react"));
var _ItemIndicator = require("../../utils/ItemIndicator");
var _ListboxItemContext = require("../item/ListboxItemContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Indicates whether the listbox item is selected.
 * Renders a `<span>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */const ListboxItemIndicator = exports.ListboxItemIndicator = /*#__PURE__*/React.forwardRef(function ListboxItemIndicator(componentProps, forwardedRef) {
  const selected = (0, _ListboxItemContext.useListboxItemContext)();
  const shouldRender = componentProps.keepMounted || selected;
  if (!shouldRender) {
    return null;
  }
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_ItemIndicator.ItemIndicator, {
    ...componentProps,
    selected: selected,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") ListboxItemIndicator.displayName = "ListboxItemIndicator";