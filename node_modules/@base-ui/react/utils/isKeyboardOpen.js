"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.isKeyboardOpen = isKeyboardOpen;
var _reasons = require("../internals/reasons");
var _store = require("./popups/store");
/**
 * Whether a popup opens from the keyboard, which lands focus in the popup. Arrow keys report
 * `list-navigation`; Enter and Space dispatch a click carrying no pointer detail.
 */
function isKeyboardOpen(reason, event) {
  return reason === _reasons.REASONS.listNavigation || (0, _store.isKeyboardClick)(reason, event);
}