"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxItemContext = void 0;
exports.useListboxItemContext = useListboxItemContext;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
/** Whether the item is selected. */
const ListboxItemContext = exports.ListboxItemContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ListboxItemContext.displayName = "ListboxItemContext";
function useListboxItemContext() {
  const selected = React.useContext(ListboxItemContext);
  if (selected === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(108, "Base UI: ListboxItemContext is missing. ListboxItem parts must be placed within <Listbox.Item>.") : (0, _formatErrorMessage2.default)(108));
  }
  return selected;
}