"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ToastDescription = void 0;
var React = _interopRequireWildcard(require("react"));
var _useToastLabelPart = require("../utils/useToastLabelPart");
/**
 * A description that describes the toast.
 * Can be used as the default message for the toast when no title is provided.
 * Renders a `<p>` element.
 *
 * Documentation: [Base UI Toast](https://base-ui.com/react/components/toast)
 */
const ToastDescription = exports.ToastDescription = /*#__PURE__*/React.forwardRef(function ToastDescription(componentProps, forwardedRef) {
  return (0, _useToastLabelPart.useToastLabelPart)(componentProps, forwardedRef, 'p');
});
if (process.env.NODE_ENV !== "production") ToastDescription.displayName = "ToastDescription";