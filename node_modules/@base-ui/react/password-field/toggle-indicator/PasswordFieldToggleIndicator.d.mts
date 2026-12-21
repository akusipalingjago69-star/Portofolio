import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
import type { TransitionStatus } from "../../internals/useTransitionStatus.mjs";
/**
 * Indicates whether the password is revealed or hidden.
 * Renders a `<span>` element that is hidden from assistive technology.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
export declare const PasswordFieldToggleIndicator: React.ForwardRefExoticComponent<Omit<PasswordFieldToggleIndicatorProps, "ref"> & React.RefAttributes<HTMLSpanElement>>;
export interface PasswordFieldToggleIndicatorState {
  /**
   * Whether the password is currently revealed as plain text.
   */
  revealed: boolean;
  /**
   * Whether the toggle should ignore user interaction.
   */
  disabled: boolean;
  /**
   * The transition status of the component.
   */
  transitionStatus: TransitionStatus;
}
export interface PasswordFieldToggleIndicatorProps extends BaseUIComponentProps<'span', PasswordFieldToggleIndicatorState> {
  /**
   * The password state the indicator renders in.
   * Use `'on'` for the icon shown while the password is revealed (the toggle is pressed), and
   * `'off'` for the icon shown while it is hidden.
   * When omitted, the indicator always renders.
   */
  match?: 'on' | 'off' | undefined;
}
export declare namespace PasswordFieldToggleIndicator {
  type State = PasswordFieldToggleIndicatorState;
  type Props = PasswordFieldToggleIndicatorProps;
}