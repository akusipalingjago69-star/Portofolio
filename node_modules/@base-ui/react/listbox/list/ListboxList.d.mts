import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
/**
 * A container for the listbox items.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export declare const ListboxList: React.ForwardRefExoticComponent<Omit<ListboxListProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export interface ListboxListState {
  /**
   * Whether the listbox is disabled.
   */
  disabled: boolean;
  /**
   * The orientation of the listbox.
   */
  orientation: 'vertical' | 'horizontal';
}
export interface ListboxListProps extends BaseUIComponentProps<'div', ListboxListState> {}
export declare namespace ListboxList {
  type Props = ListboxListProps;
  type State = ListboxListState;
}