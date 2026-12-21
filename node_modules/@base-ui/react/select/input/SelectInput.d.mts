import * as React from 'react';
import type { FilterDropdownInputProps, FilterDropdownInputState } from "../../filter-dropdown/input/FilterDropdownInput.mjs";
/**
 * A search field that filters the select items.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders an `<input>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export declare const SelectInput: React.ForwardRefExoticComponent<Omit<SelectInputProps, "ref"> & React.RefAttributes<HTMLInputElement>>;
export interface SelectInputState extends FilterDropdownInputState {}
export interface SelectInputProps extends FilterDropdownInputProps {}
export declare namespace SelectInput {
  type State = SelectInputState;
  type Props = SelectInputProps;
}