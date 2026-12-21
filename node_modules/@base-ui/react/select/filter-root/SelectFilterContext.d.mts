import * as React from 'react';
import type { HTMLProps } from "../../internals/types.mjs";
import type { SelectFilterPopup } from "./SelectFilterPopup.mjs";
import type { SelectFilterList } from "./SelectFilterList.mjs";
import type { SelectFilterGroup } from "./SelectFilterGroup.mjs";
import type { SelectFilterItem } from "./SelectFilterItem.mjs";
/**
 * The filter implementation that the filterable root hands to the parts below it. Only the root
 * that `Select.FilterProvider` renders imports it, so a plain select never bundles it.
 */
export interface SelectFilterImpl {
  Popup: typeof SelectFilterPopup;
  List: typeof SelectFilterList;
  Group: typeof SelectFilterGroup;
  Item: typeof SelectFilterItem;
  /** The props the filter adds to the trigger. */
  useTriggerProps: () => HTMLProps;
}
/** Static below a filter root: the implementation never changes, so subscribers never re-render. */
export declare const SelectFilterImplContext: React.Context<SelectFilterImpl | null>;
/** The filter implementation when the select is filterable, otherwise `null`. */
export declare function useSelectFilterImpl(): SelectFilterImpl | null;
/** Throws when a filter part renders in a select that isn't wrapped in `Select.FilterProvider`. */
export declare function useSelectFilterPart(part: string): void;
/** The hook a plain select's trigger calls in place of the injected one. */
export declare function useUnfilteredTriggerProps(): HTMLProps;
export interface SelectFilterNavigationContext {
  /** Whether the trigger was last pressed by a screen reader. */
  virtualPressRef: React.RefObject<boolean>;
}
export declare const SelectFilterNavigationContext: React.Context<SelectFilterNavigationContext>;
export declare function useSelectFilterNavigationContext(): SelectFilterNavigationContext;