"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectListPlain = exports.SelectList = void 0;
var React = _interopRequireWildcard(require("react"));
var _SelectRootContext = require("../root/SelectRootContext");
var _SelectPositionerContext = require("../positioner/SelectPositionerContext");
var _useRenderElement = require("../../internals/useRenderElement");
var _styles = require("../../utils/styles");
var _utils = require("../popup/utils");
var _SelectFilterContext = require("../filter-root/SelectFilterContext");
var _jsxRuntime = require("react/jsx-runtime");
const SelectListPlain = exports.SelectListPlain = /*#__PURE__*/React.forwardRef(function SelectList(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const store = (0, _SelectRootContext.useSelectRootContext)();
  const multiple = store.useState('multiple');
  const readOnly = store.useState('readOnly');
  const {
    alignItemWithTriggerActive
  } = (0, _SelectPositionerContext.useSelectPositionerContext)();
  const hasScrollArrows = store.useState('hasScrollArrows');
  const openMethod = store.useState('openMethod');
  const id = store.useState('id');
  const defaultProps = {
    id: `${id}-list`,
    role: 'listbox',
    'aria-multiselectable': multiple || undefined,
    'aria-readonly': readOnly || undefined,
    onScroll(event) {
      store.context.scrollHandlerRef.current?.(event.currentTarget);
    },
    ...(alignItemWithTriggerActive && {
      style: _utils.LIST_FUNCTIONAL_STYLES
    }),
    className: hasScrollArrows && openMethod !== 'touch' ? _styles.styleDisableScrollbar.className : undefined
  };
  const setListElement = store.useStateSetter('listElement');
  return (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: [forwardedRef, setListElement],
    props: [defaultProps, elementProps]
  });
});

/**
 * A container for the select items.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
if (process.env.NODE_ENV !== "production") SelectListPlain.displayName = "SelectListPlain";
const SelectList = exports.SelectList = /*#__PURE__*/React.forwardRef(function SelectList(props, forwardedRef) {
  const List = (0, _SelectFilterContext.useSelectFilterImpl)()?.List ?? SelectListPlain;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(List, {
    ...props,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectList.displayName = "SelectList";