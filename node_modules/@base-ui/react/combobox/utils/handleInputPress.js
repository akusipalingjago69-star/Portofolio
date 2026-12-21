"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.handleInputPress = handleInputPress;
var _dom = require("@floating-ui/utils/dom");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _element = require("../../utils/popups/element");
function handleInputPress(event, store, disabled, shouldIgnoreTarget) {
  if (event.baseUIHandlerPrevented) {
    return;
  }
  const target = (0, _shadowDom.getTarget)(event.nativeEvent);
  const targetElement = (0, _dom.isElement)(target) ? target : null;
  if (targetElement && !(0, _shadowDom.contains)(event.currentTarget, targetElement)) {
    return;
  }
  if (targetElement !== event.currentTarget && (shouldIgnoreTarget?.(targetElement) || (0, _element.isInteractiveElement)(targetElement, event.currentTarget))) {
    return;
  }
  event.preventDefault();
  if (disabled) {
    return;
  }
  store.context.inputRef.current?.focus();
  if (store.state.openOnInputClick) {
    store.setOpen(true, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.inputPress, event.nativeEvent));
  }
}