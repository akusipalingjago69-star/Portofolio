import * as React from 'react';
import type { FilterDropdownClearProps, FilterDropdownClearState } from "../../filter-dropdown/clear/FilterDropdownClear.mjs";
/**
 * A button that clears the input text, not the selected value.
 * It's hidden from assistive technology and isn't focusable.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders a `<button>` element when the input has text.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export declare const SelectClear: React.ForwardRefExoticComponent<Omit<SelectClearProps, "ref"> & React.RefAttributes<HTMLButtonElement>>;
export interface SelectClearState extends FilterDropdownClearState {}
export interface SelectClearProps extends FilterDropdownClearProps {}
export declare namespace SelectClear {
  type State = SelectClearState;
  type Props = SelectClearProps;
}