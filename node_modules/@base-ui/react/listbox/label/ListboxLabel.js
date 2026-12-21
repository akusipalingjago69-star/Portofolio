"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxLabel = void 0;
var React = _interopRequireWildcard(require("react"));
var _useRenderElement = require("../../internals/useRenderElement");
var _useLabel = require("../../internals/labelable-provider/useLabel");
var _resolveAriaLabelledBy = require("../../utils/resolveAriaLabelledBy");
var _useStoreIdSetter = require("../../utils/useStoreIdSetter");
var _ListboxRootContext = require("../root/ListboxRootContext");
/**
 * An accessible label that is automatically associated with the listbox.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
const ListboxLabel = exports.ListboxLabel = /*#__PURE__*/React.forwardRef(function ListboxLabel(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const elementPropsWithoutId = elementProps;
  delete elementPropsWithoutId.id;
  const store = (0, _ListboxRootContext.useListboxRootContext)();
  const rootId = store.useState('id');
  const defaultLabelId = (0, _resolveAriaLabelledBy.getDefaultLabelId)(rootId);
  const setLabelId = (0, _useStoreIdSetter.useStoreIdSetter)(store, 'labelId');

  // Focus the list element directly, so a custom or changed `id` on the list can't break it.
  function focusList() {
    const listElement = store.state.listElement;
    if (listElement && !store.state.disabled) {
      (0, _useLabel.focusElementWithVisible)(listElement);
    }
  }
  const labelProps = (0, _useLabel.useLabel)({
    id: defaultLabelId,
    render,
    setLabelId,
    focusControl: focusList,
    labelsFieldControl: false
  });
  return (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: forwardedRef,
    props: [labelProps, elementProps]
  });
});
if (process.env.NODE_ENV !== "production") ListboxLabel.displayName = "ListboxLabel";