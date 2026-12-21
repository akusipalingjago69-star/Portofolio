import * as React from 'react';
import { Timeout } from '@base-ui/utils/useTimeout';
import type { TooltipHandleStore } from "../store/TooltipStore.mjs";
/**
 * The shared state of a `Tooltip.Provider`. Once a tooltip in the group opens, the others open
 * instantly until `timeout` passes after it closes.
 */
export interface TooltipDelayGroup {
  delay: number | undefined;
  closeDelay: number | undefined;
  timeout: number;
  timer: Timeout;
  /**
   * The trigger session keeping the group active, including the timeout after it closes.
   */
  current: {
    store: TooltipHandleStore<unknown>;
  } | null;
}
/**
 * Tooltips outside a provider share this group, so only one of them is open at a time. They don't
 * open instantly.
 */
export declare const DEFAULT_DELAY_GROUP: TooltipDelayGroup;
export declare const TooltipProviderContext: React.Context<TooltipDelayGroup>;
export declare function scheduleTooltipDelayGroupReset(group: TooltipDelayGroup): void;
/**
 * Joins a trigger to its provider's delay group, or to the default group outside a provider.
 * @param store The store of the trigger's tooltip.
 * @param open Whether the tooltip is open and was opened by this trigger.
 */
export declare function useTooltipDelayGroup(store: TooltipHandleStore<unknown>, open: boolean): TooltipDelayGroup;