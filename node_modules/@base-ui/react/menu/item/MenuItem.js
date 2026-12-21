"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.MenuItem = void 0;
var React = _interopRequireWildcard(require("react"));
var _MenuFilterContext = require("../filter-root/MenuFilterContext");
var _useMenuItem = require("./useMenuItem");
var _useRenderElement = require("../../internals/useRenderElement");
var _jsxRuntime = require("react/jsx-runtime");
const MenuItemPlain = /*#__PURE__*/React.forwardRef(function MenuItemPlain(componentProps, forwardedRef) {
  const {
    render,
    className,
    id: idProp,
    label,
    nativeButton = false,
    disabled: disabledProp = false,
    closeOnClick = true,
    style,
    ...elementProps
  } = componentProps;
  const {
    disabled,
    highlighted,
    itemProps,
    getItemProps,
    ref
  } = (0, _useMenuItem.useRegularMenuItem)({
    label,
    id: idProp,
    disabled: disabledProp,
    closeOnClick,
    nativeButton
  }, forwardedRef);
  const state = {
    disabled,
    highlighted
  };
  return (0, _useRenderElement.useRenderElement)('div', componentProps, {
    state,
    props: [itemProps, elementProps, getItemProps],
    ref
  });
});

/**
 * An individual interactive item in the menu.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Menu](https://base-ui.com/react/components/menu)
 */
if (process.env.NODE_ENV !== "production") MenuItemPlain.displayName = "MenuItemPlain";
const MenuItem = exports.MenuItem = /*#__PURE__*/React.forwardRef(function MenuItem(props, forwardedRef) {
  const filterItem = (0, _MenuFilterContext.useMenuFilterItem)(props, forwardedRef);
  if (!filterItem.visible) {
    return null;
  }
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(MenuItemPlain, {
    ...props,
    ref: filterItem.ref
  });
});
if (process.env.NODE_ENV !== "production") MenuItem.displayName = "MenuItem";