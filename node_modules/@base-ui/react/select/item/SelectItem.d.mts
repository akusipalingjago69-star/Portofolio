import * as React from 'react';
import type { BaseUIComponentProps, NonNativeButtonProps } from "../../internals/types.mjs";
interface SelectItemPlainProps extends SelectItemProps {
  /** Set by the filter, which points the input's `aria-activedescendant` at the option. */
  id?: string | undefined;
}
export declare const SelectItemPlain: React.ForwardRefExoticComponent<Omit<SelectItemPlainProps, "ref"> & React.RefAttributes<HTMLElement>>;
/**
 * An individual option in the select popup.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export declare const SelectItem: React.NamedExoticComponent<Omit<SelectItemProps, "ref"> & React.RefAttributes<HTMLElement>>;
export interface SelectItemState {
  /**
   * Whether the item should ignore user interaction.
   */
  disabled: boolean;
  /**
   * Whether the item is selected.
   */
  selected: boolean;
  /**
   * Whether the item is highlighted.
   */
  highlighted: boolean;
}
export interface SelectItemProps extends NonNativeButtonProps, Omit<BaseUIComponentProps<'div', SelectItemState>, 'id'> {
  children?: React.ReactNode;
  /**
   * A unique value that identifies this select item.
   * @default null
   */
  value?: any;
  /**
   * Whether the component should ignore user interaction.
   * @default false
   */
  disabled?: boolean | undefined;
  /**
   * Overrides the text used for keyboard text navigation and filtering inside `Select.FilterProvider`.
   *
   * Defaults to the item text content if not provided.
   */
  label?: string | undefined;
}
export declare namespace SelectItem {
  type State = SelectItemState;
  type Props = SelectItemProps;
}
export {};