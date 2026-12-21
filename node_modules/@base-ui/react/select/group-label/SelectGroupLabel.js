"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectGroupLabel = void 0;
var React = _interopRequireWildcard(require("react"));
var _useRegisteredLabelId = require("../../utils/useRegisteredLabelId");
var _SelectGroupContext = require("../group/SelectGroupContext");
var _useRenderElement = require("../../internals/useRenderElement");
/**
 * An accessible label that is automatically associated with its parent group.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
const SelectGroupLabel = exports.SelectGroupLabel = /*#__PURE__*/React.forwardRef(function SelectGroupLabel(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    id: idProp,
    ...elementProps
  } = componentProps;
  const {
    setLabelId
  } = (0, _SelectGroupContext.useSelectGroupContext)();
  const id = (0, _useRegisteredLabelId.useRegisteredLabelId)(componentProps, setLabelId);
  return (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: forwardedRef,
    props: [{
      id,
      'aria-hidden': true
    }, elementProps]
  });
});
if (process.env.NODE_ENV !== "production") SelectGroupLabel.displayName = "SelectGroupLabel";