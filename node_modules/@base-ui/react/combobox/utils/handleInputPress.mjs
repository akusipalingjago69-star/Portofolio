import { isElement } from '@floating-ui/utils/dom';
import { contains, getTarget } from '@base-ui/utils/shadowDom';
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { isInteractiveElement } from "../../utils/popups/element.mjs";
export function handleInputPress(event, store, disabled, shouldIgnoreTarget) {
  if (event.baseUIHandlerPrevented) {
    return;
  }
  const target = getTarget(event.nativeEvent);
  const targetElement = isElement(target) ? target : null;
  if (targetElement && !contains(event.currentTarget, targetElement)) {
    return;
  }
  if (targetElement !== event.currentTarget && (shouldIgnoreTarget?.(targetElement) || isInteractiveElement(targetElement, event.currentTarget))) {
    return;
  }
  event.preventDefault();
  if (disabled) {
    return;
  }
  store.context.inputRef.current?.focus();
  if (store.state.openOnInputClick) {
    store.setOpen(true, createChangeEventDetails(REASONS.inputPress, event.nativeEvent));
  }
}