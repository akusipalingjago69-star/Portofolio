"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.FloatingPortalLite = void 0;
var React = _interopRequireWildcard(require("react"));
var _FloatingPortal = require("./FloatingPortal");
/**
 * `FloatingPortal` includes tabbable logic handling for focus management.
 * For components that don't need tabbable logic, use `FloatingPortalLite`.
 * @internal
 */
const FloatingPortalLite = exports.FloatingPortalLite = /*#__PURE__*/React.forwardRef(function FloatingPortalLite(componentProps, forwardedRef) {
  const {
    children,
    container,
    className,
    render,
    style,
    ...elementProps
  } = componentProps;
  const {
    subtree
  } = (0, _FloatingPortal.useFloatingPortalNode)({
    container,
    ref: forwardedRef,
    componentProps,
    elementProps,
    children
  });
  return subtree;
});
if (process.env.NODE_ENV !== "production") FloatingPortalLite.displayName = "FloatingPortalLite";