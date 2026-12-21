"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useForcedRerendering = useForcedRerendering;
var React = _interopRequireWildcard(require("react"));
/**
 * Returns a function that forces a rerender.
 */
function useForcedRerendering() {
  return React.useReducer(increment, 0)[1];
}

// Must produce a new value on every dispatch: a toggle would let an even number of batched
// dispatches land back on the previous state and React would bail out of the rerender.
function increment(count) {
  return count + 1;
}