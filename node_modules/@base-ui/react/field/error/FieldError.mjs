'use client';

import * as React from 'react';
import { useFieldRootContext } from "../../internals/field-root-context/FieldRootContext.mjs";
import { fieldValidityMapping } from "../../internals/field-constants/constants.mjs";
import { useFormContext } from "../../internals/form-context/FormContext.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { resolveRenderedId } from "../../internals/resolveRenderedId.mjs";
import { useOpenChangeComplete } from "../../internals/useOpenChangeComplete.mjs";
import { transitionStatusMapping } from "../../internals/stateAttributesMapping.mjs";
import { useTransitionStatus } from "../../internals/useTransitionStatus.mjs";
import { getFormError } from "../utils/getFormError.mjs";
import { useFieldMessageId } from "../utils/useFieldMessageId.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
const stateAttributesMapping = {
  ...fieldValidityMapping,
  ...transitionStatusMapping
};

/**
 * An error message displayed if the field control fails validation.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Field](https://base-ui.com/react/components/field)
 */
export const FieldError = /*#__PURE__*/React.forwardRef(function FieldError(componentProps, forwardedRef) {
  const {
    render,
    id: idProp,
    className,
    match,
    style,
    ...elementProps
  } = componentProps;
  const defaultId = useBaseUiId(idProp);
  const {
    validityData,
    state: fieldState,
    name
  } = useFieldRootContext(false);
  const {
    errors
  } = useFormContext();
  const formError = getFormError(errors, name);
  const hasSpecificMatch = typeof match === 'string';
  const rendered = match === true || !fieldState.disabled && (hasSpecificMatch ? Boolean(validityData.state[match]) : !!formError || validityData.state.valid === false);
  const {
    mounted,
    transitionStatus,
    setMounted
  } = useTransitionStatus(rendered);

  // Resolve only while mounted: unwrapping a pending lazy render element suspends.
  const id = mounted ? resolveRenderedId(componentProps, defaultId) || undefined : undefined;
  useFieldMessageId(rendered ? id : undefined);
  const errorRef = React.useRef(null);
  const [lastRendered, setLastRendered] = React.useState([null, null]);
  let error = validityData.error;
  if (!hasSpecificMatch && formError) {
    error = formError;
  } else if (validityData.errors.length > 1) {
    error = validityData.errors;
  }
  let errorMessage = error;
  if (Array.isArray(error)) {
    errorMessage = error.length > 1 ? /*#__PURE__*/_jsx("ul", {
      children: error.map(message => /*#__PURE__*/_jsx("li", {
        children: message
      }, message))
    }) : error[0];
  }
  const errorKey = Array.isArray(error) ? JSON.stringify(error) : error;
  if (rendered && errorKey !== lastRendered[0]) {
    setLastRendered([errorKey, errorMessage]);
  }
  useOpenChangeComplete({
    open: rendered,
    ref: errorRef,
    onComplete() {
      if (!rendered) {
        setMounted(false);
      }
    }
  });
  const state = {
    ...fieldState,
    transitionStatus
  };
  const element = useRenderElement('div', componentProps, {
    ref: [forwardedRef, errorRef],
    state,
    props: [{
      id,
      children: rendered ? errorMessage : lastRendered[1]
    }, elementProps],
    stateAttributesMapping,
    enabled: mounted
  });
  if (!mounted) {
    return null;
  }
  return element;
});
if (process.env.NODE_ENV !== "production") FieldError.displayName = "FieldError";