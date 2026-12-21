"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PasswordFieldGroup = void 0;
var React = _interopRequireWildcard(require("react"));
var _useRenderElement = require("../../internals/useRenderElement");
var _constants = require("../../internals/field-constants/constants");
var _PasswordFieldRootContext = require("../root/PasswordFieldRootContext");
/**
 * Groups the password input and its visibility toggle.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
const PasswordFieldGroup = exports.PasswordFieldGroup = /*#__PURE__*/React.forwardRef(function PasswordFieldGroup(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const {
    state
  } = (0, _PasswordFieldRootContext.usePasswordFieldRootContext)();
  return (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: forwardedRef,
    state,
    props: elementProps,
    stateAttributesMapping: _constants.fieldValidityMapping
  });
});
if (process.env.NODE_ENV !== "production") PasswordFieldGroup.displayName = "PasswordFieldGroup";