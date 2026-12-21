import { getComputedStyle, getParentNode, isHTMLElement, isLastTraversableNode } from '@floating-ui/utils/dom';
export { stopEvent } from "../../utils/popups/event.mjs";
export { isIndexOutOfListBounds, isListIndexDisabled, findNonDisabledListIndex, getMaxListIndex, getMinListIndex } from "./listIndex.mjs";
export const ARROW_UP = 'ArrowUp';
export const ARROW_DOWN = 'ArrowDown';
export const ARROW_LEFT = 'ArrowLeft';
export const ARROW_RIGHT = 'ArrowRight';
export const HOME = 'Home';
export const END = 'End';
export const PAGE_UP = 'PageUp';
export const PAGE_DOWN = 'PageDown';
export const COMPOSITE_KEYS = new Set([ARROW_UP, ARROW_DOWN, ARROW_LEFT, ARROW_RIGHT, HOME, END]);
export const SHIFT = 'Shift';
export const MODIFIER_KEYS = [SHIFT, 'Control', 'Alt', 'Meta'];
export function isNativeInput(element) {
  return isHTMLElement(element) && (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT' && element.selectionStart != null);
}
export function scrollIntoViewIfNeeded(scrollContainer, element, direction, orientation) {
  if (!scrollContainer || !element || !element.scrollTo) {
    return;
  }
  scrollContainer.scrollTo({
    // LTR aligns the right edges first, RTL the left ones.
    left: getScrollTarget(scrollContainer, element, true, orientation !== 'vertical', direction === 'ltr'),
    top: getScrollTarget(scrollContainer, element, false, orientation !== 'horizontal', false),
    behavior: 'auto'
  });
}

/**
 * The scroll position on one axis that brings `element` into view, or the current one when it is
 * already visible. `preferEnd` picks the edge to align when the element overflows both.
 */
function getScrollTarget(scrollContainer, element, isHorizontal, enabled, preferEnd) {
  const start = isHorizontal ? 'Left' : 'Top';
  const end = isHorizontal ? 'Right' : 'Bottom';
  const size = isHorizontal ? 'Width' : 'Height';
  const scroll = scrollContainer[`scroll${start}`];
  const clientSize = scrollContainer[`client${size}`];
  if (enabled && clientSize < scrollContainer[`scroll${size}`]) {
    const offset = getLayoutOffset(element, scrollContainer)[isHorizontal ? 'left' : 'top'];
    const containerStyles = getComputedStyle(scrollContainer);
    const elementStyles = getComputedStyle(element);
    const paddingStart = parseFloat(containerStyles[`scrollPadding${start}`]) || 0;
    const paddingEnd = parseFloat(containerStyles[`scrollPadding${end}`]) || 0;
    const startEdge = offset - (parseFloat(elementStyles[`scrollMargin${start}`]) || 0);
    const endEdge = offset + element[`offset${size}`] + (parseFloat(elementStyles[`scrollMargin${end}`]) || 0);
    const overflowsStart = startEdge < scroll + paddingStart;
    if (endEdge > scroll + clientSize - paddingEnd && (preferEnd || !overflowsStart)) {
      return endEdge - clientSize + paddingEnd;
    }
    if (overflowsStart) {
      return startEdge - paddingStart;
    }
  }
  return scroll;
}

/**
 * The element's layout offset from the ancestor's padding box. Measures both from the top of their
 * `offsetParent` chains, so it works whether or not the ancestor is positioned.
 */
export function getLayoutOffset(element, ancestor) {
  const elementOffset = getCumulativeOffset(element);
  const ancestorOffset = getCumulativeOffset(ancestor);
  let left = elementOffset.left - ancestorOffset.left - ancestor.clientLeft;
  let top = elementOffset.top - ancestorOffset.top - ancestor.clientTop;

  // Layout offsets ignore scrolling, so subtract the scroll of containers between the element and
  // the ancestor (`getParentNode` crosses shadow boundaries). The ancestor's own scroll is left
  // out: the element scrolls along with it.
  let node = getParentNode(element);
  while (isHTMLElement(node) && node !== ancestor && !isLastTraversableNode(node)) {
    left -= node.scrollLeft;
    top -= node.scrollTop;
    node = getParentNode(node);
  }
  return {
    left,
    top
  };
}
function getCumulativeOffset(element) {
  let left = 0;
  let top = 0;
  let currentElement = element;
  while (currentElement != null) {
    left += currentElement.offsetLeft;
    top += currentElement.offsetTop;
    const offsetParent = currentElement.offsetParent;
    if (offsetParent != null) {
      left += offsetParent.clientLeft;
      top += offsetParent.clientTop;
    }
    currentElement = offsetParent;
  }
  return {
    left,
    top
  };
}