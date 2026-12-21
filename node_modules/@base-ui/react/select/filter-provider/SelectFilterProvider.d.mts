import * as React from 'react';
import type { SelectFilterProviderOptions } from "./SelectFilterProviderOptions.mjs";
import type { FilterDropdownRoot } from "../../filter-dropdown/root/FilterDropdownRootContext.mjs";
/**
 * Enables filtering for the select it wraps. Add `Select.Input` to the popup and place its items
 * in `Select.List`.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export declare function SelectFilterProvider(props: SelectFilterProvider.Props): React.JSX.Element;
export interface SelectFilterProviderState {}
export interface SelectFilterProviderProps extends SelectFilterProviderOptions {
  /**
   * The `<Select.Root>` to make filterable.
   */
  children?: React.ReactNode;
}
export type SelectFilterProviderChangeEventReason = FilterDropdownRoot.ChangeEventReason;
export type SelectFilterProviderChangeEventDetails = FilterDropdownRoot.ChangeEventDetails & {
  /**
   * When `reason` is `input-clear` in multiple mode, indicates whether an item press caused the
   * clear.
   */
  isItemPress?: boolean | undefined;
};
export declare namespace SelectFilterProvider {
  type State = SelectFilterProviderState;
  type Props = SelectFilterProviderProps;
  type ChangeEventReason = SelectFilterProviderChangeEventReason;
  type ChangeEventDetails = SelectFilterProviderChangeEventDetails;
}