'use client';

import * as React from 'react';
import { addEventListener } from '@base-ui/utils/addEventListener';
import { mergeCleanups } from '@base-ui/utils/mergeCleanups';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { ownerDocument } from '@base-ui/utils/owner';
import { isShadowRoot } from '@floating-ui/utils/dom';
import { useFieldControl } from "../../field/control/useFieldControl.mjs";
import { FieldControlOwnerContext } from "../../field/control/FieldControlOwnerContext.mjs";
import { fieldValidityMapping } from "../../internals/field-constants/constants.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { useRenderedId } from "../../internals/resolveRenderedId.mjs";
import { styleHideNativeReveal } from "../../utils/styles.mjs";
import { useCSPContext } from "../../internals/csp-context/CSPContext.mjs";
import { usePasswordFieldRootContext } from "../root/PasswordFieldRootContext.mjs";

/**
 * The password input.
 * Renders an `<input>` element.
 * It turns `autocomplete` off while revealed, so browsers don't save the password to autofill
 * history.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const PasswordFieldInput = /*#__PURE__*/React.forwardRef(function PasswordFieldInput(componentProps, forwardedRef) {
  const {
    id: idProp,
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const {
    state: {
      revealed,
      disabled
    },
    requestRevealed,
    fallbackInputId,
    setRenderedInputId,
    inputRef
  } = usePasswordFieldRootContext();
  const {
    nonce,
    disableStyleElements
  } = useCSPContext();

  // An id on the input or its render element is published to the Root, so the toggle's
  // `aria-controls` follows it once mounted.
  const [id, registerIdRef] = useRenderedId({
    id: idProp,
    render
  }, fallbackInputId, setRenderedInputId);

  // The Root owns `disabled`, so the input and the toggle share it.
  const control = useFieldControl({
    ...elementProps,
    id,
    disabled
  });

  // A field that starts revealed mounts as `type="password"` and switches to text once mounted.
  // WebKit, Blink and Gecko all remember that a field has been a password field and keep
  // treating it as one once it's revealed, so they still offer to save a password typed while it
  // shows as text. A field that starts hidden already mounts as one, so it doesn't re-render.
  // This keeps the server-rendered markup masked too.
  const [maskedForMount, setMaskedForMount] = React.useState(revealed);
  const showsText = revealed && !maskedForMount;

  // The last native input attached. A ref callback that changes on every render reattaches to
  // the same input, which must not switch its type again: that clears the browser's undo history.
  const lastInputRef = React.useRef(null);

  // The input's form is read when the events fire, so a late or changed form owner is followed.
  const handleFormEvent = useStableCallback(event => {
    const input = inputRef.current;
    if (input && event.target === input.form) {
      requestRevealed(event.type === 'submit' ? REASONS.formSubmit : REASONS.formReset, event);
    }
  });

  // Runs whenever a native input is attached, so one rendered after the Root, or later by a
  // render element, is covered too. The merged ref calls the cleanup when the input detaches.
  const handleInputRef = React.useCallback(input => {
    if (!input) {
      return undefined;
    }

    // A native input that replaces another one while revealed is created as text. Making it a
    // password field once gives it the same classification as the first one.
    if (input !== lastInputRef.current && input.type !== 'password') {
      const type = input.type;
      input.type = 'password';
      input.type = type;
    }
    lastInputRef.current = input;
    setMaskedForMount(false);

    // Capture listeners run before a form handler can stop propagation. `submit` and `reset`
    // don't leave a shadow root, so the input's shadow root is listened to as well as its
    // document, which also covers an input moved into its form after it attaches.
    const doc = ownerDocument(input);
    const rootNode = input.getRootNode();
    const targets = isShadowRoot(rootNode) ? [doc, rootNode] : [doc];
    return mergeCleanups(...targets.flatMap(target => [addEventListener(target, 'reset', handleFormEvent, true), addEventListener(target, 'submit', handleFormEvent, true)]));
  }, [handleFormEvent]);
  const state = {
    ...control.state,
    revealed
  };
  const element = useRenderElement('input', componentProps, {
    ref: [forwardedRef, inputRef, registerIdRef, handleInputRef, control.ref],
    state,
    props: [
    // Password-friendly defaults; consumer props override them.
    {
      autoComplete: 'current-password',
      autoCapitalize: 'off',
      autoCorrect: 'off',
      spellCheck: false
    }, ...control.props,
    // Hides the browser's own reveal button, through the style rendered below.
    {
      className: styleHideNativeReveal.className
    },
    // The input owns `type`, so a spread `type` can't break switching. While revealed,
    // `autocomplete` is off, which keeps the value out of autofill history whatever the
    // submission path.
    showsText ? {
      type: 'text',
      autoComplete: 'off'
    } : {
      type: 'password'
    }],
    stateAttributesMapping: fieldValidityMapping
  });
  return /*#__PURE__*/_jsxs(React.Fragment, {
    children: [!disableStyleElements && styleHideNativeReveal.getElement(nonce), /*#__PURE__*/_jsx(FieldControlOwnerContext.Provider, {
      value: control.state,
      children: element
    })]
  });
});
if (process.env.NODE_ENV !== "production") PasswordFieldInput.displayName = "PasswordFieldInput";