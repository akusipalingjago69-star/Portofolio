"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PasswordFieldToggleContext = void 0;
var React = _interopRequireWildcard(require("react"));
/**
 * Whether the toggle should ignore user interaction.
 */
const PasswordFieldToggleContext = exports.PasswordFieldToggleContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") PasswordFieldToggleContext.displayName = "PasswordFieldToggleContext";