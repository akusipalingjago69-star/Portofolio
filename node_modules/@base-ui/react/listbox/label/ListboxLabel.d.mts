import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
/**
 * An accessible label that is automatically associated with the listbox.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export declare const ListboxLabel: React.ForwardRefExoticComponent<Omit<ListboxLabelProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export interface ListboxLabelState {}
export type ListboxLabelProps = Omit<BaseUIComponentProps<'div', ListboxLabelState>, 'id'>;
export declare namespace ListboxLabel {
  type State = ListboxLabelState;
  type Props = ListboxLabelProps;
}