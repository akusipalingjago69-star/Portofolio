"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectSelectionContext = exports.SelectRootContext = exports.SelectDisabledContext = void 0;
exports.useSelectDisabledContext = useSelectDisabledContext;
exports.useSelectRootContext = useSelectRootContext;
exports.useSelectSelectionContext = useSelectSelectionContext;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
const SelectRootContext = exports.SelectRootContext = /*#__PURE__*/React.createContext(undefined);
// When options and a controlled value change together, item reconciliation can run before
// the store syncs and clear the new selection using stale inputs. React context provides
// the current render's value and selection mode. https://github.com/mui/base-ui/issues/5875
if (process.env.NODE_ENV !== "production") SelectRootContext.displayName = "SelectRootContext";
const SelectSelectionContext = exports.SelectSelectionContext = /*#__PURE__*/React.createContext(null);

// The store syncs `disabled` in a layout effect, so the trigger would keep the previous value for
// one commit and stay disabled while effects in the same commit try to focus it.
// https://github.com/mui/base-ui/issues/6464
if (process.env.NODE_ENV !== "production") SelectSelectionContext.displayName = "SelectSelectionContext";
const SelectDisabledContext = exports.SelectDisabledContext = /*#__PURE__*/React.createContext(false);
if (process.env.NODE_ENV !== "production") SelectDisabledContext.displayName = "SelectDisabledContext";
function useSelectRootContext() {
  const store = React.useContext(SelectRootContext);
  if (store === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(60, "SelectRootContext is missing. Select parts must be placed within <Select.Root>.") : (0, _formatErrorMessage2.default)(60));
  }
  return store;
}
function useSelectSelectionContext() {
  const selection = React.useContext(SelectSelectionContext);
  if (selection === null) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(60, "SelectRootContext is missing. Select parts must be placed within <Select.Root>.") : (0, _formatErrorMessage2.default)(60));
  }
  return selection;
}
function useSelectDisabledContext() {
  return React.useContext(SelectDisabledContext);
}