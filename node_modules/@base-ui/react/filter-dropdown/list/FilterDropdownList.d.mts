import type { BaseUIComponentProps, HTMLProps } from "../../internals/types.mjs";
export interface FilterDropdownListState {}
export interface FilterDropdownListProps extends BaseUIComponentProps<'div', FilterDropdownListState> {
  id?: string | undefined;
  /**
   * The host's own props, kept apart from the consumer's so that `className` and `style`
   * functions are resolved rather than merged as strings.
   */
  internalProps?: HTMLProps | undefined;
}
export declare namespace FilterDropdownList {
  type Props = FilterDropdownListProps;
  type State = FilterDropdownListState;
}