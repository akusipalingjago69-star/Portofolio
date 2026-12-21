"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.FieldDescription = void 0;
var React = _interopRequireWildcard(require("react"));
var _FieldRootContext = require("../../internals/field-root-context/FieldRootContext");
var _constants = require("../../internals/field-constants/constants");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _resolveRenderedId = require("../../internals/resolveRenderedId");
var _useRenderElement = require("../../internals/useRenderElement");
var _FieldItemContext = require("../item/FieldItemContext");
var _useFieldMessageId = require("../utils/useFieldMessageId");
/**
 * A paragraph with additional information about the field.
 * Renders a `<p>` element.
 *
 * Documentation: [Base UI Field](https://base-ui.com/react/components/field)
 */
const FieldDescription = exports.FieldDescription = /*#__PURE__*/React.forwardRef(function FieldDescription(componentProps, forwardedRef) {
  const {
    render,
    id: idProp,
    className,
    style,
    ...elementProps
  } = componentProps;
  const defaultId = (0, _useBaseUiId.useBaseUiId)(idProp);
  const id = (0, _resolveRenderedId.resolveRenderedId)(componentProps, defaultId) || undefined;
  const fieldRootContext = (0, _FieldRootContext.useFieldRootContext)(false);
  const fieldItemContext = (0, _FieldItemContext.useFieldItemContext)();
  const state = {
    ...fieldRootContext.state,
    disabled: fieldRootContext.disabled || fieldItemContext.disabled
  };
  (0, _useFieldMessageId.useFieldMessageId)(id);
  const element = (0, _useRenderElement.useRenderElement)('p', componentProps, {
    ref: forwardedRef,
    state,
    props: [{
      id
    }, elementProps],
    stateAttributesMapping: _constants.fieldValidityMapping
  });
  return element;
});
if (process.env.NODE_ENV !== "production") FieldDescription.displayName = "FieldDescription";