'use client';

import * as React from 'react';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { fieldValidityMapping } from "../../internals/field-constants/constants.mjs";
import { usePasswordFieldRootContext } from "../root/PasswordFieldRootContext.mjs";

/**
 * Groups the password input and its visibility toggle.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
export const PasswordFieldGroup = /*#__PURE__*/React.forwardRef(function PasswordFieldGroup(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const {
    state
  } = usePasswordFieldRootContext();
  return useRenderElement('div', componentProps, {
    ref: forwardedRef,
    state,
    props: elementProps,
    stateAttributesMapping: fieldValidityMapping
  });
});
if (process.env.NODE_ENV !== "production") PasswordFieldGroup.displayName = "PasswordFieldGroup";