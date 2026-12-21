import * as React from 'react';
import type { BaseUIComponentProps } from "../../internals/types.mjs";
import type { PasswordFieldRoot } from "../root/PasswordFieldRoot.mjs";
/**
 * Groups the password input and its visibility toggle.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
export declare const PasswordFieldGroup: React.ForwardRefExoticComponent<Omit<PasswordFieldGroupProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export interface PasswordFieldGroupState extends PasswordFieldRoot.State {}
export interface PasswordFieldGroupProps extends BaseUIComponentProps<'div', PasswordFieldGroupState> {}
export declare namespace PasswordFieldGroup {
  type State = PasswordFieldGroupState;
  type Props = PasswordFieldGroupProps;
}