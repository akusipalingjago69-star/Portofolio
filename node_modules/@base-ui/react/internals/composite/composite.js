"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SHIFT = exports.PAGE_UP = exports.PAGE_DOWN = exports.MODIFIER_KEYS = exports.HOME = exports.END = exports.COMPOSITE_KEYS = exports.ARROW_UP = exports.ARROW_RIGHT = exports.ARROW_LEFT = exports.ARROW_DOWN = void 0;
Object.defineProperty(exports, "findNonDisabledListIndex", {
  enumerable: true,
  get: function () {
    return _listIndex.findNonDisabledListIndex;
  }
});
exports.getLayoutOffset = getLayoutOffset;
Object.defineProperty(exports, "getMaxListIndex", {
  enumerable: true,
  get: function () {
    return _listIndex.getMaxListIndex;
  }
});
Object.defineProperty(exports, "getMinListIndex", {
  enumerable: true,
  get: function () {
    return _listIndex.getMinListIndex;
  }
});
Object.defineProperty(exports, "isIndexOutOfListBounds", {
  enumerable: true,
  get: function () {
    return _listIndex.isIndexOutOfListBounds;
  }
});
Object.defineProperty(exports, "isListIndexDisabled", {
  enumerable: true,
  get: function () {
    return _listIndex.isListIndexDisabled;
  }
});
exports.isNativeInput = isNativeInput;
exports.scrollIntoViewIfNeeded = scrollIntoViewIfNeeded;
Object.defineProperty(exports, "stopEvent", {
  enumerable: true,
  get: function () {
    return _event.stopEvent;
  }
});
var _dom = require("@floating-ui/utils/dom");
var _event = require("../../utils/popups/event");
var _listIndex = require("./listIndex");
const ARROW_UP = exports.ARROW_UP = 'ArrowUp';
const ARROW_DOWN = exports.ARROW_DOWN = 'ArrowDown';
const ARROW_LEFT = exports.ARROW_LEFT = 'ArrowLeft';
const ARROW_RIGHT = exports.ARROW_RIGHT = 'ArrowRight';
const HOME = exports.HOME = 'Home';
const END = exports.END = 'End';
const PAGE_UP = exports.PAGE_UP = 'PageUp';
const PAGE_DOWN = exports.PAGE_DOWN = 'PageDown';
const COMPOSITE_KEYS = exports.COMPOSITE_KEYS = new Set([ARROW_UP, ARROW_DOWN, ARROW_LEFT, ARROW_RIGHT, HOME, END]);
const SHIFT = exports.SHIFT = 'Shift';
const MODIFIER_KEYS = exports.MODIFIER_KEYS = [SHIFT, 'Control', 'Alt', 'Meta'];
function isNativeInput(element) {
  return (0, _dom.isHTMLElement)(element) && (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT' && element.selectionStart != null);
}
function scrollIntoViewIfNeeded(scrollContainer, element, direction, orientation) {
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
    const containerStyles = (0, _dom.getComputedStyle)(scrollContainer);
    const elementStyles = (0, _dom.getComputedStyle)(element);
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
function getLayoutOffset(element, ancestor) {
  const elementOffset = getCumulativeOffset(element);
  const ancestorOffset = getCumulativeOffset(ancestor);
  let left = elementOffset.left - ancestorOffset.left - ancestor.clientLeft;
  let top = elementOffset.top - ancestorOffset.top - ancestor.clientTop;

  // Layout offsets ignore scrolling, so subtract the scroll of containers between the element and
  // the ancestor (`getParentNode` crosses shadow boundaries). The ancestor's own scroll is left
  // out: the element scrolls along with it.
  let node = (0, _dom.getParentNode)(element);
  while ((0, _dom.isHTMLElement)(node) && node !== ancestor && !(0, _dom.isLastTraversableNode)(node)) {
    left -= node.scrollLeft;
    top -= node.scrollTop;
    node = (0, _dom.getParentNode)(node);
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