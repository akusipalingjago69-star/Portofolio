"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PasswordFieldRootContext = void 0;
exports.usePasswordFieldRootContext = usePasswordFieldRootContext;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
const PasswordFieldRootContext = exports.PasswordFieldRootContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") PasswordFieldRootContext.displayName = "PasswordFieldRootContext";
function usePasswordFieldRootContext() {
  const context = React.useContext(PasswordFieldRootContext);
  if (context === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(106, "PasswordFieldRootContext is missing. PasswordField parts must be placed within <PasswordField.Root>.") : (0, _formatErrorMessage2.default)(106));
  }
  return context;
}