"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useFloatingRootStore = useFloatingRootStore;
var _useId = require("@base-ui/utils/useId");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useRefWithInit = require("@base-ui/utils/useRefWithInit");
var _popupTriggerMap = require("../popupTriggerMap");
var _PopupTree = require("../tree/PopupTree");
var _FloatingRootStore = require("./FloatingRootStore");
/**
 * What `useFloatingRootStore` syncs into its store.
 */

/**
 * Creates a `FloatingRootStore` for components that manage their open state without a popup
 * store. The open state, anchor and positioner element are synced into it from a layout effect
 * whenever they change; `onOpenChange` and the nesting flag are updated during render.
 */
function useFloatingRootStore(options) {
  const {
    open = false,
    onOpenChange,
    elements = {},
    nodeId
  } = options;
  const defaultPopupId = (0, _useId.useId)();
  const popupTree = (0, _PopupTree.usePopupTree)();
  const popupParentNodeId = (0, _PopupTree.usePopupParentNodeId)();
  const store = (0, _useRefWithInit.useRefWithInit)(() => new _FloatingRootStore.FloatingRootStore({
    open,
    onOpenChange,
    anchorElement: elements.anchor ?? null,
    positionerElement: elements.positionerElement ?? null,
    triggerElements: new _popupTriggerMap.PopupTriggerMap(),
    defaultPopupId,
    popupTree,
    popupNodeId: nodeId,
    popupParentNodeId
  })).current;
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    const valuesToSync = {
      open,
      defaultPopupId
    };
    if (elements.anchor !== undefined) {
      valuesToSync.anchorElement = elements.anchor;
    }
    if (elements.positionerElement !== undefined) {
      valuesToSync.positionerElement = elements.positionerElement;
    }
    store.update(valuesToSync);
  }, [open, defaultPopupId, elements.anchor, elements.positionerElement, store]);
  store.useSyncedValues({
    popupTree,
    popupNodeId: nodeId,
    popupParentNodeId
  });
  store.context.onOpenChange = onOpenChange;
  return store;
}