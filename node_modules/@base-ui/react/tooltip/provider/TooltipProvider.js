"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.TooltipProvider = void 0;
var _useTimeout = require("@base-ui/utils/useTimeout");
var _useOnMount = require("@base-ui/utils/useOnMount");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useRefWithInit = require("@base-ui/utils/useRefWithInit");
var _TooltipProviderContext = require("./TooltipProviderContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Provides a shared delay for multiple tooltips. The grouping logic ensures that
 * once a tooltip becomes visible, the adjacent tooltips will be shown instantly.
 *
 * Documentation: [Base UI Tooltip](https://base-ui.com/react/components/tooltip)
 */
const TooltipProvider = exports.TooltipProvider = function TooltipProvider(props) {
  const {
    delay,
    closeDelay,
    timeout = 400
  } = props;
  const group = (0, _useRefWithInit.useRefWithInit)(() => ({
    delay,
    closeDelay,
    timeout,
    timer: new _useTimeout.Timeout(),
    current: null
  })).current;
  (0, _useOnMount.useOnMount)(() => () => {
    // Activity preserves the group when it disconnects effects. Release the session with its timer.
    group.timer.clear();
    group.current = null;
  });

  // Triggers read these when the pointer enters or leaves, so updating them doesn't re-render.
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    group.delay = delay;
    group.closeDelay = closeDelay;
    if (group.timeout !== timeout) {
      group.timeout = timeout;
      if (group.timer.isStarted()) {
        (0, _TooltipProviderContext.scheduleTooltipDelayGroupReset)(group);
      }
    }
  }, [group, delay, closeDelay, timeout]);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_TooltipProviderContext.TooltipProviderContext.Provider, {
    value: group,
    children: props.children
  });
};
if (process.env.NODE_ENV !== "production") TooltipProvider.displayName = "TooltipProvider";