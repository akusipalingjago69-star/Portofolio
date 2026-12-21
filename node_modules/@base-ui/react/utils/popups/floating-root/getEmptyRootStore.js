"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getEmptyRootStore = getEmptyRootStore;
var _popupTriggerMap = require("../popupTriggerMap");
var _FloatingRootStore = require("./FloatingRootStore");
/**
 * Creates a closed `FloatingRootStore` with no anchor or elements, for parts that need a store
 * before the real one exists, such as a Navigation Menu positioner whose item hasn't opened yet.
 */
function getEmptyRootStore() {
  return new _FloatingRootStore.FloatingRootStore({
    open: false,
    positionerElement: null,
    anchorElement: null,
    triggerElements: new _popupTriggerMap.PopupTriggerMap(),
    defaultPopupId: undefined,
    onOpenChange: undefined
  });
}