'use client';

import { useId } from '@base-ui/utils/useId';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useRefWithInit } from '@base-ui/utils/useRefWithInit';
import { PopupTriggerMap } from "../popupTriggerMap.mjs";
import { usePopupParentNodeId, usePopupTree } from "../tree/PopupTree.mjs";
import { FloatingRootStore } from "./FloatingRootStore.mjs";

/**
 * What `useFloatingRootStore` syncs into its store.
 */

/**
 * Creates a `FloatingRootStore` for components that manage their open state without a popup
 * store. The open state, anchor and positioner element are synced into it from a layout effect
 * whenever they change; `onOpenChange` and the nesting flag are updated during render.
 */
export function useFloatingRootStore(options) {
  const {
    open = false,
    onOpenChange,
    elements = {},
    nodeId
  } = options;
  const defaultPopupId = useId();
  const popupTree = usePopupTree();
  const popupParentNodeId = usePopupParentNodeId();
  const store = useRefWithInit(() => new FloatingRootStore({
    open,
    onOpenChange,
    anchorElement: elements.anchor ?? null,
    positionerElement: elements.positionerElement ?? null,
    triggerElements: new PopupTriggerMap(),
    defaultPopupId,
    popupTree,
    popupNodeId: nodeId,
    popupParentNodeId
  })).current;
  useIsoLayoutEffect(() => {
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