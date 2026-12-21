import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
import type { InputChangeEventDetails, InputChangeEventReason, InputProps, InputState } from "../../input/Input.mjs";
/**
 * The password input.
 * Renders an `<input>` element.
 * It turns `autocomplete` off while revealed, so browsers don't save the password to autofill
 * history.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
export declare const PasswordFieldInput: React.ForwardRefExoticComponent<Omit<PasswordFieldInputProps, "ref"> & React.RefAttributes<HTMLInputElement>>;
export interface PasswordFieldInputState extends InputState {
  /**
   * Whether the password is currently revealed as plain text.
   */
  revealed: boolean;
}
export interface PasswordFieldInputProps extends Omit<InputProps, 'type' | 'disabled' | 'className' | 'style' | 'render'>, Pick<BaseUIComponentProps<'input', PasswordFieldInputState>, 'className' | 'style' | 'render'> {
  /**
   * The id of the input element.
   * The toggle's `aria-controls` follows it once the input mounts. To point it at the input in
   * server-rendered markup, set `id` on `PasswordField.Root` instead. Inside a Field, the Field's
   * id is used until hydration.
   */
  id?: string | undefined;
  /**
   * The browser autofill hint for the input.
   * Use `'new-password'` on sign-up or change-password forms so browsers and password managers
   * offer to generate one.
   * While the password is revealed, the input renders `autocomplete="off"` instead.
   * Set it here rather than on a `render` element, whose props take precedence.
   * @default 'current-password'
   */
  autoComplete?: InputProps['autoComplete'] | undefined;
}
export type PasswordFieldInputChangeEventReason = InputChangeEventReason;
export type PasswordFieldInputChangeEventDetails = InputChangeEventDetails;
export declare namespace PasswordFieldInput {
  type State = PasswordFieldInputState;
  type Props = PasswordFieldInputProps;
  type ChangeEventReason = PasswordFieldInputChangeEventReason;
  type ChangeEventDetails = PasswordFieldInputChangeEventDetails;
}