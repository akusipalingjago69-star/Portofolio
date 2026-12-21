import { PopupTriggerMap } from "../popupTriggerMap.mjs";
import { FloatingRootStore } from "./FloatingRootStore.mjs";

/**
 * Creates a closed `FloatingRootStore` with no anchor or elements, for parts that need a store
 * before the real one exists, such as a Navigation Menu positioner whose item hasn't opened yet.
 */
export function getEmptyRootStore() {
  return new FloatingRootStore({
    open: false,
    positionerElement: null,
    anchorElement: null,
    triggerElements: new PopupTriggerMap(),
    defaultPopupId: undefined,
    onOpenChange: undefined
  });
}