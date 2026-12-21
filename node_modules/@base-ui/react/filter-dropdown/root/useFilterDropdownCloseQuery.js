"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useFilterDropdownCloseQuery = useFilterDropdownCloseQuery;
var React = _interopRequireWildcard(require("react"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
/**
 * Retains the displayed query and filtered items while a filter popup closes, and clears the
 * committed value once it has unmounted. The input lives inside the popup, so the value stays in
 * use until then: clearing it earlier would change whatever the consumer renders from it, such
 * as externally filtered items, while the popup animates out.
 */
function useFilterDropdownCloseQuery(parameters) {
  const {
    open,
    mounted,
    value,
    onValueChange
  } = parameters;
  const [closeQuery, setCloseQuery] = React.useState(null);
  const previousOpenRef = React.useRef(open);
  const pendingResetRef = React.useRef(false);
  const settlePendingReset = (0, _useStableCallback.useStableCallback)(() => {
    pendingResetRef.current = false;
    if (value !== '') {
      onValueChange('', (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.popupClose));
    }
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    const wasOpen = previousOpenRef.current;
    previousOpenRef.current = open;
    if (wasOpen && !open && value !== '') {
      pendingResetRef.current = true;
      setCloseQuery(value);
    } else if ((open || !mounted) && closeQuery !== null) {
      // A reopen that interrupts the exit never unmounts, so it settles the pending reset too.
      setCloseQuery(null);
      settlePendingReset();
    }
  }, [open, mounted, value, closeQuery, settlePendingReset]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => () => {
    if (pendingResetRef.current) {
      settlePendingReset();
    }
  }, [settlePendingReset]);
  return !open && closeQuery !== null ? closeQuery : value;
}