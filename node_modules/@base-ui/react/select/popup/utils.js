"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.LIST_FUNCTIONAL_STYLES = void 0;
exports.clearStyles = clearStyles;
exports.getMaxScrollTop = getMaxScrollTop;
var _scrollEdges = require("../../utils/scrollEdges");
function clearStyles(element, originalStyles) {
  if (element) {
    Object.assign(element.style, originalStyles);
  }
}
function getMaxScrollTop(scroller) {
  return (0, _scrollEdges.getMaxScrollOffset)(scroller.scrollHeight, scroller.clientHeight);
}
const LIST_FUNCTIONAL_STYLES = exports.LIST_FUNCTIONAL_STYLES = {
  position: 'relative',
  maxHeight: '100%',
  overflowX: 'hidden',
  overflowY: 'auto'
};