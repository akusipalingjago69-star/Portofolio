"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterNavigationContext = exports.SelectFilterImplContext = void 0;
exports.useSelectFilterImpl = useSelectFilterImpl;
exports.useSelectFilterNavigationContext = useSelectFilterNavigationContext;
exports.useSelectFilterPart = useSelectFilterPart;
exports.useUnfilteredTriggerProps = useUnfilteredTriggerProps;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
var _empty = require("@base-ui/utils/empty");
var _SelectRootContext = require("../root/SelectRootContext");
/**
 * The filter implementation that the filterable root hands to the parts below it. Only the root
 * that `Select.FilterProvider` renders imports it, so a plain select never bundles it.
 */

/** Static below a filter root: the implementation never changes, so subscribers never re-render. */
const SelectFilterImplContext = exports.SelectFilterImplContext = /*#__PURE__*/React.createContext(null);

/** The filter implementation when the select is filterable, otherwise `null`. */
if (process.env.NODE_ENV !== "production") SelectFilterImplContext.displayName = "SelectFilterImplContext";
function useSelectFilterImpl() {
  const impl = React.useContext(SelectFilterImplContext);
  // A plain select nested inside a filterable one keeps its own parts.
  return React.useContext(_SelectRootContext.SelectRootContext)?.context.filterable ? impl : null;
}

/** Throws when a filter part renders in a select that isn't wrapped in `Select.FilterProvider`. */
function useSelectFilterPart(part) {
  if (useSelectFilterImpl() === null) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(105, part, "<Select.%s> must be placed in a select wrapped in <Select.FilterProvider>. It reads the filter query and the matching items from the provider, which a plain select does not have. Wrap the <Select.Root> it belongs to in <Select.FilterProvider>. See https://base-ui.com/react/components/select#filtering") : (0, _formatErrorMessage2.default)(105, part));
  }
}

/** The hook a plain select's trigger calls in place of the injected one. */
function useUnfilteredTriggerProps() {
  return _empty.EMPTY_OBJECT;
}
// The engine's own context check fires first when a part renders outside the provider.
const SelectFilterNavigationContext = exports.SelectFilterNavigationContext = /*#__PURE__*/React.createContext({
  virtualPressRef: {
    current: false
  }
});
if (process.env.NODE_ENV !== "production") SelectFilterNavigationContext.displayName = "SelectFilterNavigationContext";
function useSelectFilterNavigationContext() {
  return React.useContext(SelectFilterNavigationContext);
}