"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useMenuItem = useMenuItem;
exports.useRegularMenuItem = useRegularMenuItem;
var React = _interopRequireWildcard(require("react"));
var _useMergedRefs = require("@base-ui/utils/useMergedRefs");
var _useButton = require("../../internals/use-button");
var _mergeProps = require("../../merge-props");
var _useMenuItemCommonProps = require("./useMenuItemCommonProps");
var _MenuRootContext = require("../root/MenuRootContext");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _useCompositeListItem = require("../../internals/composite/list/useCompositeListItem");
function useMenuItem(params) {
  const {
    closeOnClick,
    disabled,
    highlighted,
    id,
    nativeButton,
    isSubmenuTrigger
  } = params;
  const itemRef = React.useRef(null);
  const {
    getButtonProps,
    buttonRef
  } = (0, _useButton.useButton)({
    disabled,
    focusableWhenDisabled: true,
    native: nativeButton,
    composite: true
  });
  const commonProps = (0, _useMenuItemCommonProps.useMenuItemCommonProps)({
    closeOnClick,
    highlighted,
    id,
    itemRef,
    isSubmenuTrigger
  });
  function getItemProps(externalProps) {
    return (0, _mergeProps.mergeProps)(commonProps, externalProps, getButtonProps);
  }
  return {
    getItemProps,
    itemRef: (0, _useMergedRefs.useMergedRefs)(itemRef, buttonRef)
  };
}

/**
 * `useMenuItem` for an item of the nearest menu, with the list registration and store state every
 * such item needs.
 */
function useRegularMenuItem(params, forwardedRef) {
  const {
    store
  } = (0, _MenuRootContext.useMenuRootContext)();
  const listItem = (0, _useCompositeListItem.useCompositeListItem)({
    guess: true,
    label: params.label
  });
  const id = (0, _useBaseUiId.useBaseUiId)(params.id);
  const rootDisabled = store.useState('disabled');
  const highlighted = store.useState('isActive', listItem.index);
  const itemProps = store.useState('itemProps');
  const disabled = params.disabled || rootDisabled;
  const {
    getItemProps,
    itemRef
  } = useMenuItem({
    closeOnClick: params.closeOnClick,
    disabled,
    highlighted,
    id,
    nativeButton: params.nativeButton
  });
  return {
    disabled,
    highlighted,
    itemProps,
    getItemProps,
    ref: [itemRef, forwardedRef, listItem.ref]
  };
}