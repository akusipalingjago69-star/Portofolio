"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PasswordFieldToggleIndicator = void 0;
var React = _interopRequireWildcard(require("react"));
var _useRenderElement = require("../../internals/useRenderElement");
var _useOpenChangeComplete = require("../../internals/useOpenChangeComplete");
var _useTransitionStatus = require("../../internals/useTransitionStatus");
var _stateAttributesMapping = require("../../internals/stateAttributesMapping");
var _PasswordFieldRootContext = require("../root/PasswordFieldRootContext");
var _PasswordFieldToggleContext = require("../toggle/PasswordFieldToggleContext");
/**
 * Indicates whether the password is revealed or hidden.
 * Renders a `<span>` element that is hidden from assistive technology.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
const PasswordFieldToggleIndicator = exports.PasswordFieldToggleIndicator = /*#__PURE__*/React.forwardRef(function PasswordFieldToggleIndicator(componentProps, forwardedRef) {
  const {
    match,
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const {
    state: {
      revealed,
      disabled: rootDisabled
    }
  } = (0, _PasswordFieldRootContext.usePasswordFieldRootContext)();

  // Inside a toggle, the indicator follows the toggle's own `disabled` prop too.
  const disabled = React.useContext(_PasswordFieldToggleContext.PasswordFieldToggleContext) ?? rootDisabled;

  // Without `match`, the indicator always renders and reflects the state through `data-revealed`.
  const rendered = match === undefined || match === 'on' === revealed;
  const {
    mounted,
    transitionStatus,
    setMounted
  } = (0, _useTransitionStatus.useTransitionStatus)(rendered);
  const indicatorRef = React.useRef(null);
  (0, _useOpenChangeComplete.useOpenChangeComplete)({
    batch: true,
    enabled: !rendered,
    open: rendered,
    ref: indicatorRef,
    onComplete() {
      if (!rendered) {
        setMounted(false);
      }
    }
  });
  const state = {
    revealed,
    disabled,
    transitionStatus
  };

  // Disabled while unmounted so a render element is never resolved, or suspended on, for an
  // indicator that isn't shown.
  return (0, _useRenderElement.useRenderElement)('span', componentProps, {
    enabled: mounted,
    ref: [forwardedRef, indicatorRef],
    state,
    props: [{
      'aria-hidden': true
    }, elementProps],
    stateAttributesMapping: _stateAttributesMapping.transitionStatusMapping
  });
});
if (process.env.NODE_ENV !== "production") PasswordFieldToggleIndicator.displayName = "PasswordFieldToggleIndicator";