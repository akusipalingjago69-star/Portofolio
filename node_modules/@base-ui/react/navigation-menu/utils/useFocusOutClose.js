"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useFocusOutClose = useFocusOutClose;
var _shadowDom = require("@base-ui/utils/shadowDom");
var _PopupTree = require("../../utils/popups/tree/PopupTree");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _NavigationMenuRootContext = require("../root/NavigationMenuRootContext");
/**
 * Returns a blur handler for triggers and links that closes the menu when focus leaves it.
 */
function useFocusOutClose() {
  const {
    setValue,
    popupElement,
    positionerElement,
    rootRef
  } = (0, _NavigationMenuRootContext.useNavigationMenuRootContext)();
  const nodeId = (0, _NavigationMenuRootContext.useNavigationMenuTreeContext)();
  const tree = (0, _PopupTree.usePopupTree)();
  return function handleBlur(event) {
    const relatedTarget = event.relatedTarget;
    if (positionerElement && popupElement && !(0, _shadowDom.contains)(popupElement, event.currentTarget) && !(0, _shadowDom.contains)(popupElement, relatedTarget) && !(0, _shadowDom.contains)(rootRef.current, relatedTarget) && !tree?.descendantContains(nodeId, relatedTarget)) {
      setValue(null, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.focusOut, event.nativeEvent));
    }
  };
}