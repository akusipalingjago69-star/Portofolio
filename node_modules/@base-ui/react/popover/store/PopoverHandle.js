"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PopoverHandle = void 0;
exports.createPopoverHandle = createPopoverHandle;
var _PopoverStore = require("./PopoverStore");
var _popupHandle = require("../../utils/popups/popupHandle");
/**
 * Controls a Popover imperatively and associates detached `Popover.Trigger` components with a
 * `Popover.Root`. Create one with `Popover.createHandle()` and pass it to the `handle` prop of the
 * root and of any triggers rendered outside of it.
 *
 * The imperative methods take effect only while a root using this handle is mounted; calls made
 * before a root attaches (or after it unmounts) are ignored.
 */
class PopoverHandle extends _popupHandle.BasePopupHandle {
  constructor() {
    super((0, _PopoverStore.createNullPopoverStore)(), 'Popover');
  }
}

/**
 * Creates a new handle to connect a Popover.Root with detached Popover.Trigger components.
 */
exports.PopoverHandle = PopoverHandle;
function createPopoverHandle() {
  return new PopoverHandle();
}