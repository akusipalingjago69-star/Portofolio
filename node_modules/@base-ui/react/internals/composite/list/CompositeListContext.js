"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.CompositeListContext = void 0;
exports.useCompositeListContext = useCompositeListContext;
var React = _interopRequireWildcard(require("react"));
var _empty = require("@base-ui/utils/empty");
// Items can render without a list, for example combobox items in a virtualized list, so the
// defaults keep them inert: registrations are dropped and guesses stay unresolved.
const CompositeListContext = exports.CompositeListContext = /*#__PURE__*/React.createContext({
  register: _empty.NOOP,
  unregister: _empty.NOOP,
  subscribeMapChange: () => _empty.NOOP,
  guessIndex: () => -1
});
if (process.env.NODE_ENV !== "production") CompositeListContext.displayName = "CompositeListContext";
function useCompositeListContext() {
  return React.useContext(CompositeListContext);
}