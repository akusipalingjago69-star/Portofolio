"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxGroupLabel = void 0;
var React = _interopRequireWildcard(require("react"));
var _useRenderElement = require("../../internals/useRenderElement");
var _useRegisteredLabelId = require("../../utils/useRegisteredLabelId");
var _ListboxGroupContext = require("../group/ListboxGroupContext");
/**
 * An accessible label that is automatically associated with its parent group.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
const ListboxGroupLabel = exports.ListboxGroupLabel = /*#__PURE__*/React.forwardRef(function ListboxGroupLabel(componentProps, forwardedRef) {
  const {
    className,
    render,
    style,
    id: idProp,
    ...elementProps
  } = componentProps;
  const {
    setLabelId
  } = (0, _ListboxGroupContext.useListboxGroupContext)();
  const id = (0, _useRegisteredLabelId.useRegisteredLabelId)(componentProps, setLabelId);
  const element = (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: forwardedRef,
    props: [{
      id,
      'aria-hidden': true
    }, elementProps]
  });
  return element;
});
if (process.env.NODE_ENV !== "production") ListboxGroupLabel.displayName = "ListboxGroupLabel";