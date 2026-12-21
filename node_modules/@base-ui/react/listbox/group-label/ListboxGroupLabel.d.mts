import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
/**
 * An accessible label that is automatically associated with its parent group.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export declare const ListboxGroupLabel: React.ForwardRefExoticComponent<Omit<ListboxGroupLabelProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export interface ListboxGroupLabelState {}
export interface ListboxGroupLabelProps extends BaseUIComponentProps<'div', ListboxGroupLabelState> {}
export declare namespace ListboxGroupLabel {
  type State = ListboxGroupLabelState;
  type Props = ListboxGroupLabelProps;
}