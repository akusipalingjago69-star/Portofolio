"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PasswordFieldInput = void 0;
var React = _interopRequireWildcard(require("react"));
var _addEventListener = require("@base-ui/utils/addEventListener");
var _mergeCleanups = require("@base-ui/utils/mergeCleanups");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _owner = require("@base-ui/utils/owner");
var _dom = require("@floating-ui/utils/dom");
var _useFieldControl = require("../../field/control/useFieldControl");
var _FieldControlOwnerContext = require("../../field/control/FieldControlOwnerContext");
var _constants = require("../../internals/field-constants/constants");
var _useRenderElement = require("../../internals/useRenderElement");
var _reasons = require("../../internals/reasons");
var _resolveRenderedId = require("../../internals/resolveRenderedId");
var _styles = require("../../utils/styles");
var _CSPContext = require("../../internals/csp-context/CSPContext");
var _PasswordFieldRootContext = require("../root/PasswordFieldRootContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * The password input.
 * Renders an `<input>` element.
 * It turns `autocomplete` off while revealed, so browsers don't save the password to autofill
 * history.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */const PasswordFieldInput = exports.PasswordFieldInput = /*#__PURE__*/React.forwardRef(function PasswordFieldInput(componentProps, forwardedRef) {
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
  } = (0, _PasswordFieldRootContext.usePasswordFieldRootContext)();
  const {
    nonce,
    disableStyleElements
  } = (0, _CSPContext.useCSPContext)();

  // An id on the input or its render element is published to the Root, so the toggle's
  // `aria-controls` follows it once mounted.
  const [id, registerIdRef] = (0, _resolveRenderedId.useRenderedId)({
    id: idProp,
    render
  }, fallbackInputId, setRenderedInputId);

  // The Root owns `disabled`, so the input and the toggle share it.
  const control = (0, _useFieldControl.useFieldControl)({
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
  const handleFormEvent = (0, _useStableCallback.useStableCallback)(event => {
    const input = inputRef.current;
    if (input && event.target === input.form) {
      requestRevealed(event.type === 'submit' ? _reasons.REASONS.formSubmit : _reasons.REASONS.formReset, event);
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
    const doc = (0, _owner.ownerDocument)(input);
    const rootNode = input.getRootNode();
    const targets = (0, _dom.isShadowRoot)(rootNode) ? [doc, rootNode] : [doc];
    return (0, _mergeCleanups.mergeCleanups)(...targets.flatMap(target => [(0, _addEventListener.addEventListener)(target, 'reset', handleFormEvent, true), (0, _addEventListener.addEventListener)(target, 'submit', handleFormEvent, true)]));
  }, [handleFormEvent]);
  const state = {
    ...control.state,
    revealed
  };
  const element = (0, _useRenderElement.useRenderElement)('input', componentProps, {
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
      className: _styles.styleHideNativeReveal.className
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
    stateAttributesMapping: _constants.fieldValidityMapping
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(React.Fragment, {
    children: [!disableStyleElements && _styles.styleHideNativeReveal.getElement(nonce), /*#__PURE__*/(0, _jsxRuntime.jsx)(_FieldControlOwnerContext.FieldControlOwnerContext.Provider, {
      value: control.state,
      children: element
    })]
  });
});
if (process.env.NODE_ENV !== "production") PasswordFieldInput.displayName = "PasswordFieldInput";