"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.GroupCollectionContext = void 0;
var React = _interopRequireWildcard(require("react"));
/**
 * The items of the closest `Combobox.Group` that received `items`.
 */
const GroupCollectionContext = exports.GroupCollectionContext = /*#__PURE__*/React.createContext(null);
if (process.env.NODE_ENV !== "production") GroupCollectionContext.displayName = "GroupCollectionContext";