"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.MenubarContext = void 0;
var React = _interopRequireWildcard(require("react"));
// Share the parent metadata across the bar's menus. The trigger implementation
// stays separate because the metadata is part of the exported MenuParent type.

const MenubarContext = exports.MenubarContext = /*#__PURE__*/React.createContext(null);
if (process.env.NODE_ENV !== "production") MenubarContext.displayName = "MenubarContext";