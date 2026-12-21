import * as React from 'react';
import type { BaseUIComponentProps, NativeButtonProps } from "../../internals/types.mjs";
/**
 * A button that toggles the password's visibility.
 * Renders a `<button>` element.
 * Label it with `aria-label` or text outside the indicator, which is hidden from assistive
 * technology.
 * Its pressed state is announced to screen readers, so don't change the label when it's pressed.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
export declare const PasswordFieldToggle: React.ForwardRefExoticComponent<Omit<PasswordFieldToggleProps, "ref"> & React.RefAttributes<HTMLButtonElement>>;
export interface PasswordFieldToggleState {
  /**
   * Whether the password is currently revealed as plain text.
   */
  revealed: boolean;
  /**
   * Whether the toggle should ignore user interaction.
   */
  disabled: boolean;
}
export interface PasswordFieldToggleProps extends NativeButtonProps, Omit<BaseUIComponentProps<'button', PasswordFieldToggleState>, 'type'> {
  /**
   * Whether the toggle should ignore user interaction.
   * Use the `disabled` prop on `PasswordField.Root` to disable the input as well.
   * @default false
   */
  disabled?: boolean | undefined;
}
export declare namespace PasswordFieldToggle {
  type State = PasswordFieldToggleState;
  type Props = PasswordFieldToggleProps;
}