import * as React from 'react';
import type { HTMLProps } from "../../internals/types.mjs";
import type { UseMenuItemCommonPropsParameters } from "./useMenuItemCommonProps.mjs";
export declare function useMenuItem(params: UseMenuItemParameters): UseMenuItemReturnValue;
/**
 * `useMenuItem` for an item of the nearest menu, with the list registration and store state every
 * such item needs.
 */
export declare function useRegularMenuItem(params: UseRegularMenuItemParameters, forwardedRef: React.ForwardedRef<HTMLElement>): UseRegularMenuItemReturnValue;
export interface UseRegularMenuItemParameters extends Pick<UseMenuItemParameters, 'closeOnClick' | 'disabled' | 'id' | 'nativeButton'> {
  /**
   * Overrides the text used for keyboard text navigation and filtering.
   */
  label: string | undefined;
}
export interface UseRegularMenuItemReturnValue extends Pick<UseMenuItemReturnValue, 'getItemProps'> {
  /**
   * Whether the item or its menu is disabled.
   */
  disabled: boolean;
  /**
   * Whether the item is highlighted.
   */
  highlighted: boolean;
  /**
   * The list navigation props of the menu.
   */
  itemProps: HTMLProps;
  /**
   * The refs to attach to the item's element.
   */
  ref: React.Ref<HTMLElement>[];
}
export interface UseMenuItemParameters extends Omit<UseMenuItemCommonPropsParameters, 'itemRef'> {
  /**
   * Whether the component should ignore user interaction.
   */
  disabled: boolean;
  /**
   * Whether the component renders a native `<button>` element when replacing it
   * via the `render` prop.
   * Set to `false` if the rendered element is not a button (for example, `<div>`).
   * @default false
   */
  nativeButton: boolean;
}
export interface UseMenuItemReturnValue {
  /**
   * Resolver for the root slot's props.
   * @param externalProps event handlers for the root slot
   * @returns props that should be spread on the root slot
   */
  getItemProps: (externalProps?: HTMLProps) => HTMLProps;
  /**
   * The ref to the component's root DOM element.
   */
  itemRef: React.RefCallback<HTMLElement> | null;
}
export interface UseMenuItemState {}