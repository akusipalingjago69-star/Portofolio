import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
import type { TransitionStatus } from "../../internals/useTransitionStatus.mjs";
/**
 * Renders the indicator of a checkbox or radio item, keeping it mounted until its exit
 * transition finishes.
 */
export declare function useMenuItemIndicator(componentProps: MenuItemIndicatorProps, forwardedRef: React.ForwardedRef<HTMLSpanElement>, item: Omit<MenuItemIndicatorState, 'transitionStatus'>): React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | null;
interface MenuItemIndicatorState {
  checked: boolean;
  disabled: boolean;
  highlighted: boolean;
  transitionStatus: TransitionStatus;
}
interface MenuItemIndicatorProps extends BaseUIComponentProps<'span', MenuItemIndicatorState> {
  keepMounted?: boolean | undefined;
}
export {};