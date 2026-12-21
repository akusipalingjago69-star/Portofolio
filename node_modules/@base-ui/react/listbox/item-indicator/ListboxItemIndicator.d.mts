import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
import type { TransitionStatus } from "../../internals/useTransitionStatus.mjs";
/**
 * Indicates whether the listbox item is selected.
 * Renders a `<span>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export declare const ListboxItemIndicator: React.ForwardRefExoticComponent<Omit<ListboxItemIndicatorProps, "ref"> & React.RefAttributes<HTMLSpanElement>>;
export interface ListboxItemIndicatorState {
  /**
   * Whether the item is selected.
   */
  selected: boolean;
  /**
   * The transition status of the component.
   */
  transitionStatus: TransitionStatus;
}
export interface ListboxItemIndicatorProps extends BaseUIComponentProps<'span', ListboxItemIndicatorState> {
  children?: React.ReactNode;
  /**
   * Whether to keep the HTML element in the DOM when the item is not selected.
   * @default false
   */
  keepMounted?: boolean | undefined;
}
export declare namespace ListboxItemIndicator {
  type State = ListboxItemIndicatorState;
  type Props = ListboxItemIndicatorProps;
}