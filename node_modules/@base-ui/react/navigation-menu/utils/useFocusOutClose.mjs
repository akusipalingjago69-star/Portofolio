'use client';

import { contains } from '@base-ui/utils/shadowDom';
import { usePopupTree } from "../../utils/popups/tree/PopupTree.mjs";
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { useNavigationMenuRootContext, useNavigationMenuTreeContext } from "../root/NavigationMenuRootContext.mjs";

/**
 * Returns a blur handler for triggers and links that closes the menu when focus leaves it.
 */
export function useFocusOutClose() {
  const {
    setValue,
    popupElement,
    positionerElement,
    rootRef
  } = useNavigationMenuRootContext();
  const nodeId = useNavigationMenuTreeContext();
  const tree = usePopupTree();
  return function handleBlur(event) {
    const relatedTarget = event.relatedTarget;
    if (positionerElement && popupElement && !contains(popupElement, event.currentTarget) && !contains(popupElement, relatedTarget) && !contains(rootRef.current, relatedTarget) && !tree?.descendantContains(nodeId, relatedTarget)) {
      setValue(null, createChangeEventDetails(REASONS.focusOut, event.nativeEvent));
    }
  };
}