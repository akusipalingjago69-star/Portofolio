'use client';

import * as React from 'react';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { useOpenChangeComplete } from "../../internals/useOpenChangeComplete.mjs";
import { useTransitionStatus } from "../../internals/useTransitionStatus.mjs";
import { transitionStatusMapping } from "../../internals/stateAttributesMapping.mjs";
import { usePasswordFieldRootContext } from "../root/PasswordFieldRootContext.mjs";
import { PasswordFieldToggleContext } from "../toggle/PasswordFieldToggleContext.mjs";

/**
 * Indicates whether the password is revealed or hidden.
 * Renders a `<span>` element that is hidden from assistive technology.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
export const PasswordFieldToggleIndicator = /*#__PURE__*/React.forwardRef(function PasswordFieldToggleIndicator(componentProps, forwardedRef) {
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
  } = usePasswordFieldRootContext();

  // Inside a toggle, the indicator follows the toggle's own `disabled` prop too.
  const disabled = React.useContext(PasswordFieldToggleContext) ?? rootDisabled;

  // Without `match`, the indicator always renders and reflects the state through `data-revealed`.
  const rendered = match === undefined || match === 'on' === revealed;
  const {
    mounted,
    transitionStatus,
    setMounted
  } = useTransitionStatus(rendered);
  const indicatorRef = React.useRef(null);
  useOpenChangeComplete({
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
  return useRenderElement('span', componentProps, {
    enabled: mounted,
    ref: [forwardedRef, indicatorRef],
    state,
    props: [{
      'aria-hidden': true
    }, elementProps],
    stateAttributesMapping: transitionStatusMapping
  });
});
if (process.env.NODE_ENV !== "production") PasswordFieldToggleIndicator.displayName = "PasswordFieldToggleIndicator";