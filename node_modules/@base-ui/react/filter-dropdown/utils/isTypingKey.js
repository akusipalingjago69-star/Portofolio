"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.isTypingKey = isTypingKey;
/** Whether a key types a character, which belongs in the filter input. */
function isTypingKey(event) {
  return event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey;
}