"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.FieldError = void 0;
var React = _interopRequireWildcard(require("react"));
var _FieldRootContext = require("../../internals/field-root-context/FieldRootContext");
var _constants = require("../../internals/field-constants/constants");
var _FormContext = require("../../internals/form-context/FormContext");
var _useRenderElement = require("../../internals/useRenderElement");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _resolveRenderedId = require("../../internals/resolveRenderedId");
var _useOpenChangeComplete = require("../../internals/useOpenChangeComplete");
var _stateAttributesMapping = require("../../internals/stateAttributesMapping");
var _useTransitionStatus = require("../../internals/useTransitionStatus");
var _getFormError = require("../utils/getFormError");
var _useFieldMessageId = require("../utils/useFieldMessageId");
var _jsxRuntime = require("react/jsx-runtime");
const stateAttributesMapping = {
  ..._constants.fieldValidityMapping,
  ..._stateAttributesMapping.transitionStatusMapping
};

/**
 * An error message displayed if the field control fails validation.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Field](https://base-ui.com/react/components/field)
 */
const FieldError = exports.FieldError = /*#__PURE__*/React.forwardRef(function FieldError(componentProps, forwardedRef) {
  const {
    render,
    id: idProp,
    className,
    match,
    style,
    ...elementProps
  } = componentProps;
  const defaultId = (0, _useBaseUiId.useBaseUiId)(idProp);
  const {
    validityData,
    state: fieldState,
    name
  } = (0, _FieldRootContext.useFieldRootContext)(false);
  const {
    errors
  } = (0, _FormContext.useFormContext)();
  const formError = (0, _getFormError.getFormError)(errors, name);
  const hasSpecificMatch = typeof match === 'string';
  const rendered = match === true || !fieldState.disabled && (hasSpecificMatch ? Boolean(validityData.state[match]) : !!formError || validityData.state.valid === false);
  const {
    mounted,
    transitionStatus,
    setMounted
  } = (0, _useTransitionStatus.useTransitionStatus)(rendered);

  // Resolve only while mounted: unwrapping a pending lazy render element suspends.
  const id = mounted ? (0, _resolveRenderedId.resolveRenderedId)(componentProps, defaultId) || undefined : undefined;
  (0, _useFieldMessageId.useFieldMessageId)(rendered ? id : undefined);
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
    errorMessage = error.length > 1 ? /*#__PURE__*/(0, _jsxRuntime.jsx)("ul", {
      children: error.map(message => /*#__PURE__*/(0, _jsxRuntime.jsx)("li", {
        children: message
      }, message))
    }) : error[0];
  }
  const errorKey = Array.isArray(error) ? JSON.stringify(error) : error;
  if (rendered && errorKey !== lastRendered[0]) {
    setLastRendered([errorKey, errorMessage]);
  }
  (0, _useOpenChangeComplete.useOpenChangeComplete)({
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
  const element = (0, _useRenderElement.useRenderElement)('div', componentProps, {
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