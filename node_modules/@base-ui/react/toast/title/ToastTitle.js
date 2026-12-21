"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ToastTitle = void 0;
var React = _interopRequireWildcard(require("react"));
var _useToastLabelPart = require("../utils/useToastLabelPart");
/**
 * A title that labels the toast.
 * Renders an `<h2>` element.
 *
 * Documentation: [Base UI Toast](https://base-ui.com/react/components/toast)
 */
const ToastTitle = exports.ToastTitle = /*#__PURE__*/React.forwardRef(function ToastTitle(componentProps, forwardedRef) {
  return (0, _useToastLabelPart.useToastLabelPart)(componentProps, forwardedRef, 'h2');
});
if (process.env.NODE_ENV !== "production") ToastTitle.displayName = "ToastTitle";