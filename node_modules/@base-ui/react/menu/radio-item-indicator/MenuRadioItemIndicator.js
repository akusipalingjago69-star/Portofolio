"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.MenuRadioItemIndicator = void 0;
var React = _interopRequireWildcard(require("react"));
var _MenuRadioItemContext = require("../radio-item/MenuRadioItemContext");
var _useMenuItemIndicator = require("../utils/useMenuItemIndicator");
/**
 * Indicates whether the radio item is selected.
 * Renders a `<span>` element.
 *
 * Documentation: [Base UI Menu](https://base-ui.com/react/components/menu)
 */
const MenuRadioItemIndicator = exports.MenuRadioItemIndicator = /*#__PURE__*/React.forwardRef(function MenuRadioItemIndicator(componentProps, forwardedRef) {
  return (0, _useMenuItemIndicator.useMenuItemIndicator)(componentProps, forwardedRef, (0, _MenuRadioItemContext.useMenuRadioItemContext)());
});
if (process.env.NODE_ENV !== "production") MenuRadioItemIndicator.displayName = "MenuRadioItemIndicator";