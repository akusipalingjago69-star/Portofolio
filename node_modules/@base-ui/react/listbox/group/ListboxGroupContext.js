"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxGroupContext = void 0;
exports.useListboxGroupContext = useListboxGroupContext;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
const ListboxGroupContext = exports.ListboxGroupContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ListboxGroupContext.displayName = "ListboxGroupContext";
function useListboxGroupContext() {
  const context = React.useContext(ListboxGroupContext);
  if (context === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(107, "Base UI: ListboxGroupContext is missing. ListboxGroup parts must be placed within <Listbox.Group>.") : (0, _formatErrorMessage2.default)(107));
  }
  return context;
}