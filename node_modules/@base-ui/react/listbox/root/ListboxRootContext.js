"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxRootContext = void 0;
exports.useListboxRootContext = useListboxRootContext;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
const ListboxRootContext = exports.ListboxRootContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ListboxRootContext.displayName = "ListboxRootContext";
function useListboxRootContext() {
  const store = React.useContext(ListboxRootContext);
  if (store === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(109, "Base UI: ListboxRootContext is missing. Listbox parts must be placed within <Listbox.Root>.") : (0, _formatErrorMessage2.default)(109));
  }
  return store;
}