'use client';

import * as React from 'react';
import { activeElement } from '@base-ui/utils/shadowDom';
import { useButton } from "../../internals/use-button/useButton.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { usePasswordFieldRootContext } from "../root/PasswordFieldRootContext.mjs";
import { PasswordFieldToggleContext } from "./PasswordFieldToggleContext.mjs";

/**
 * A button that toggles the password's visibility.
 * Renders a `<button>` element.
 * Label it with `aria-label` or text outside the indicator, which is hidden from assistive
 * technology.
 * Its pressed state is announced to screen readers, so don't change the label when it's pressed.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const PasswordFieldToggle = /*#__PURE__*/React.forwardRef(function PasswordFieldToggle(componentProps, forwardedRef) {
  const {
    disabled: disabledProp = false,
    nativeButton = true,
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const {
    state: {
      revealed,
      disabled: rootDisabled
    },
    requestRevealed,
    inputId,
    inputRef
  } = usePasswordFieldRootContext();
  const disabled = rootDisabled || disabledProp;
  const {
    getButtonProps,
    buttonRef
  } = useButton({
    disabled,
    native: nativeButton
  });
  const state = {
    revealed,
    disabled
  };
  const element = useRenderElement('button', componentProps, {
    ref: [forwardedRef, buttonRef],
    state,
    props: [{
      // A toggle button: `aria-pressed` is announced reliably on change, unlike a swapped
      // `aria-label` (which VoiceOver in particular often fails to re-announce).
      'aria-pressed': revealed,
      'aria-controls': inputId,
      // A pointer press on the toggle keeps focus (and the caret) on a focused input, so the
      // user can keep typing. Keyboard activation has no `mousedown` and focuses the toggle.
      onMouseDown(event) {
        const input = inputRef.current;
        if (event.button !== 0 || !input) {
          return;
        }
        if (activeElement(input) === input) {
          event.preventDefault();
        }
      },
      onClick(event) {
        requestRevealed(REASONS.none, event.nativeEvent, event.currentTarget);
      }
    }, elementProps, getButtonProps,
    // `type` isn't part of the props, and a spread or untyped one is overridden too, so the
    // toggle doesn't submit a form.
    nativeButton ? {
      type: 'button'
    } : undefined]
  });
  return /*#__PURE__*/_jsx(PasswordFieldToggleContext.Provider, {
    value: disabled,
    children: element
  });
});
if (process.env.NODE_ENV !== "production") PasswordFieldToggle.displayName = "PasswordFieldToggle";