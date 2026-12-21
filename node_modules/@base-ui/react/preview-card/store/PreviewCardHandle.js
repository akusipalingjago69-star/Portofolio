"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PreviewCardHandle = void 0;
exports.createPreviewCardHandle = createPreviewCardHandle;
var _PreviewCardStore = require("./PreviewCardStore");
var _popupHandle = require("../../utils/popups/popupHandle");
/**
 * Controls a PreviewCard imperatively and associates detached `PreviewCard.Trigger` components with
 * a `PreviewCard.Root`. Create one with `PreviewCard.createHandle()` and pass it to the `handle`
 * prop of the root and of any triggers rendered outside of it.
 *
 * The imperative methods take effect only while a root using this handle is mounted; calls made
 * before a root attaches (or after it unmounts) are ignored.
 */
class PreviewCardHandle extends _popupHandle.BasePopupHandle {
  constructor() {
    super((0, _PreviewCardStore.createNullPreviewCardStore)(), 'PreviewCard');
  }
}

/**
 * Creates a new handle to connect a PreviewCard.Root with detached PreviewCard.Trigger components.
 */
exports.PreviewCardHandle = PreviewCardHandle;
function createPreviewCardHandle() {
  return new PreviewCardHandle();
}