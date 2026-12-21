import * as React from 'react';
import type { FilterDropdownEmptyProps, FilterDropdownEmptyState } from "../../filter-dropdown/empty/FilterDropdownEmpty.mjs";
/**
 * A message shown when the select has no matching items.
 * Requires the select to be wrapped in `Select.FilterProvider`.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export declare const SelectEmpty: React.ForwardRefExoticComponent<Omit<SelectEmptyProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export interface SelectEmptyState extends FilterDropdownEmptyState {}
export interface SelectEmptyProps extends FilterDropdownEmptyProps {}
export declare namespace SelectEmpty {
  type State = SelectEmptyState;
  type Props = SelectEmptyProps;
}