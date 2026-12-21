"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.TooltipHandle = void 0;
exports.createTooltipHandle = createTooltipHandle;
var _TooltipStore = require("./TooltipStore");
var _popupHandle = require("../../utils/popups/popupHandle");
/**
 * Controls a Tooltip imperatively and associates detached `Tooltip.Trigger` components with a
 * `Tooltip.Root`. Create one with `Tooltip.createHandle()` and pass it to the `handle` prop of the
 * root and of any triggers rendered outside of it.
 *
 * The imperative methods take effect only while a root using this handle is mounted; calls made
 * before a root attaches (or after it unmounts) are ignored.
 */
class TooltipHandle extends _popupHandle.BasePopupHandle {
  constructor() {
    super((0, _TooltipStore.createNullTooltipStore)(), 'Tooltip');
  }
}

/**
 * Creates a new handle to connect a Tooltip.Root with detached Tooltip.Trigger components.
 */
exports.TooltipHandle = TooltipHandle;
function createTooltipHandle() {
  return new TooltipHandle();
}