import * as React from 'react';
import type { BaseUIChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import type { FieldRootState } from "../../field/root/FieldRoot.mjs";
/**
 * Provides the password visibility and the input's id to the other parts.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
export declare function PasswordFieldRoot(props: PasswordFieldRoot.Props): React.JSX.Element;
export interface PasswordFieldRootState extends FieldRootState {
  /**
   * Whether the password is currently revealed as plain text.
   */
  revealed: boolean;
}
export interface PasswordFieldRootProps {
  /**
   * The id of the input element.
   */
  id?: string | undefined;
  /**
   * Whether the password is currently revealed as plain text.
   *
   * To render an uncontrolled password field, use the `defaultRevealed` prop instead.
   */
  revealed?: boolean | undefined;
  /**
   * Whether the password is initially revealed as plain text.
   *
   * To render a controlled password field, use the `revealed` prop instead.
   * @default false
   */
  defaultRevealed?: boolean | undefined;
  /**
   * Callback fired when the password visibility is requested to change.
   * Besides the toggle, submitting the owning form hides the password (`'form-submit'`), and
   * resetting it restores the initial visibility (`'form-reset'`). When `revealed` is controlled,
   * a submit or reset is reported even if the visibility already matches.
   * To submit from code, call `form.requestSubmit()`: `form.submit()` fires no `submit` event, so
   * the password stays revealed. To prevent either change, call `eventDetails.cancel()`. Calling
   * `preventDefault()` on the form's event only cancels what the browser does, such as resetting
   * the values.
   */
  onRevealedChange?: ((revealed: boolean, eventDetails: PasswordFieldRoot.ChangeEventDetails) => void) | undefined;
  /**
   * Whether the component should ignore user interaction.
   * Applies to both the input and the toggle.
   * @default false
   */
  disabled?: boolean | undefined;
  /**
   * The parts of the password field.
   */
  children?: React.ReactNode;
}
export type PasswordFieldRootChangeEventReason = typeof REASONS.none | typeof REASONS.formSubmit | typeof REASONS.formReset;
export type PasswordFieldRootChangeEventDetails = BaseUIChangeEventDetails<PasswordFieldRoot.ChangeEventReason>;
export declare namespace PasswordFieldRoot {
  type State = PasswordFieldRootState;
  type Props = PasswordFieldRootProps;
  type ChangeEventReason = PasswordFieldRootChangeEventReason;
  type ChangeEventDetails = PasswordFieldRootChangeEventDetails;
}