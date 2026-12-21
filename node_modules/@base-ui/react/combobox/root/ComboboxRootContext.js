"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ComboboxRootContext = exports.ComboboxInputValueContext = exports.ComboboxHasItemsContext = exports.ComboboxDisabledContext = exports.ComboboxDerivedItemsContext = void 0;
exports.useComboboxDerivedItemsContext = useComboboxDerivedItemsContext;
exports.useComboboxDisabledContext = useComboboxDisabledContext;
exports.useComboboxHasItemsContext = useComboboxHasItemsContext;
exports.useComboboxInputValueContext = useComboboxInputValueContext;
exports.useComboboxRootContext = useComboboxRootContext;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
const ComboboxRootContext = exports.ComboboxRootContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ComboboxRootContext.displayName = "ComboboxRootContext";
const ComboboxDerivedItemsContext = exports.ComboboxDerivedItemsContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ComboboxDerivedItemsContext.displayName = "ComboboxDerivedItemsContext";
const ComboboxHasItemsContext = exports.ComboboxHasItemsContext = /*#__PURE__*/React.createContext(false);
// `inputValue` can't be placed in the store.
// https://github.com/mui/base-ui/issues/2703
if (process.env.NODE_ENV !== "production") ComboboxHasItemsContext.displayName = "ComboboxHasItemsContext";
const ComboboxInputValueContext = exports.ComboboxInputValueContext = /*#__PURE__*/React.createContext('');

// The store syncs `disabled` in a layout effect, so the input and trigger would keep the previous
// value for one commit and stay disabled while effects in the same commit try to focus them.
// https://github.com/mui/base-ui/issues/6464
if (process.env.NODE_ENV !== "production") ComboboxInputValueContext.displayName = "ComboboxInputValueContext";
const ComboboxDisabledContext = exports.ComboboxDisabledContext = /*#__PURE__*/React.createContext(false);
if (process.env.NODE_ENV !== "production") ComboboxDisabledContext.displayName = "ComboboxDisabledContext";
function useComboboxRootContext() {
  const context = React.useContext(ComboboxRootContext);
  if (!context) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(22, "ComboboxRootContext is missing. Combobox parts must be placed within <Combobox.Root>.") : (0, _formatErrorMessage2.default)(22));
  }
  return context;
}
function useComboboxDerivedItemsContext() {
  const context = React.useContext(ComboboxDerivedItemsContext);
  if (!context) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(24, "ComboboxItemsContext is missing. Combobox parts must be placed within <Combobox.Root>.") : (0, _formatErrorMessage2.default)(24));
  }
  return context;
}
function useComboboxInputValueContext() {
  return React.useContext(ComboboxInputValueContext);
}
function useComboboxHasItemsContext() {
  return React.useContext(ComboboxHasItemsContext);
}
function useComboboxDisabledContext() {
  return React.useContext(ComboboxDisabledContext);
}