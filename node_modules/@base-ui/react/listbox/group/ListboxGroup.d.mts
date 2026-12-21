import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
/**
 * Groups related listbox items with the corresponding label.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export declare const ListboxGroup: React.ForwardRefExoticComponent<Omit<ListboxGroupProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export interface ListboxGroupState {}
export interface ListboxGroupProps extends BaseUIComponentProps<'div', ListboxGroupState> {}
export declare namespace ListboxGroup {
  type State = ListboxGroupState;
  type Props = ListboxGroupProps;
}