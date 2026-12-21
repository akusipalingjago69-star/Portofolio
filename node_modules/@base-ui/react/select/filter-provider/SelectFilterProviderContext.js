"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterProviderContext = void 0;
var React = _interopRequireWildcard(require("react"));
/**
 * What `Select.FilterProvider` hands to the root directly inside it: the filterable root
 * implementation (the provider is its only importer) and the filter props.
 */

/** Non-null only directly below a provider. The root that consumes it resets it. */
const SelectFilterProviderContext = exports.SelectFilterProviderContext = /*#__PURE__*/React.createContext(null);
if (process.env.NODE_ENV !== "production") SelectFilterProviderContext.displayName = "SelectFilterProviderContext";