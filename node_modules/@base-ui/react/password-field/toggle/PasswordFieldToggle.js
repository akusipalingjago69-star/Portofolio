"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PasswordFieldToggle = void 0;
var React = _interopRequireWildcard(require("react"));
var _shadowDom = require("@base-ui/utils/shadowDom");
var _useButton = require("../../internals/use-button/useButton");
var _useRenderElement = require("../../internals/useRenderElement");
var _reasons = require("../../internals/reasons");
var _PasswordFieldRootContext = require("../root/PasswordFieldRootContext");
var _PasswordFieldToggleContext = require("./PasswordFieldToggleContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * A button that toggles the password's visibility.
 * Renders a `<button>` element.
 * Label it with `aria-label` or text outside the indicator, which is hidden from assistive
 * technology.
 * Its pressed state is announced to screen readers, so don't change the label when it's pressed.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */const PasswordFieldToggle = exports.PasswordFieldToggle = /*#__PURE__*/React.forwardRef(function PasswordFieldToggle(componentProps, forwardedRef) {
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
  } = (0, _PasswordFieldRootContext.usePasswordFieldRootContext)();
  const disabled = rootDisabled || disabledProp;
  const {
    getButtonProps,
    buttonRef
  } = (0, _useButton.useButton)({
    disabled,
    native: nativeButton
  });
  const state = {
    revealed,
    disabled
  };
  const element = (0, _useRenderElement.useRenderElement)('button', componentProps, {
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
        if ((0, _shadowDom.activeElement)(input) === input) {
          event.preventDefault();
        }
      },
      onClick(event) {
        requestRevealed(_reasons.REASONS.none, event.nativeEvent, event.currentTarget);
      }
    }, elementProps, getButtonProps,
    // `type` isn't part of the props, and a spread or untyped one is overridden too, so the
    // toggle doesn't submit a form.
    nativeButton ? {
      type: 'button'
    } : undefined]
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_PasswordFieldToggleContext.PasswordFieldToggleContext.Provider, {
    value: disabled,
    children: element
  });
});
if (process.env.NODE_ENV !== "production") PasswordFieldToggle.displayName = "PasswordFieldToggle";