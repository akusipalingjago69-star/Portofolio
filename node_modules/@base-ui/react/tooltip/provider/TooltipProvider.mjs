'use client';

import { Timeout } from '@base-ui/utils/useTimeout';
import { useOnMount } from '@base-ui/utils/useOnMount';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useRefWithInit } from '@base-ui/utils/useRefWithInit';
import { scheduleTooltipDelayGroupReset, TooltipProviderContext } from "./TooltipProviderContext.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
/**
 * Provides a shared delay for multiple tooltips. The grouping logic ensures that
 * once a tooltip becomes visible, the adjacent tooltips will be shown instantly.
 *
 * Documentation: [Base UI Tooltip](https://base-ui.com/react/components/tooltip)
 */
export const TooltipProvider = function TooltipProvider(props) {
  const {
    delay,
    closeDelay,
    timeout = 400
  } = props;
  const group = useRefWithInit(() => ({
    delay,
    closeDelay,
    timeout,
    timer: new Timeout(),
    current: null
  })).current;
  useOnMount(() => () => {
    // Activity preserves the group when it disconnects effects. Release the session with its timer.
    group.timer.clear();
    group.current = null;
  });

  // Triggers read these when the pointer enters or leaves, so updating them doesn't re-render.
  useIsoLayoutEffect(() => {
    group.delay = delay;
    group.closeDelay = closeDelay;
    if (group.timeout !== timeout) {
      group.timeout = timeout;
      if (group.timer.isStarted()) {
        scheduleTooltipDelayGroupReset(group);
      }
    }
  }, [group, delay, closeDelay, timeout]);
  return /*#__PURE__*/_jsx(TooltipProviderContext.Provider, {
    value: group,
    children: props.children
  });
};
if (process.env.NODE_ENV !== "production") TooltipProvider.displayName = "TooltipProvider";