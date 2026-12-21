"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getMenuTreeEvents = getMenuTreeEvents;
var _createEventEmitter = require("../../utils/popups/createEventEmitter");
/**
 * The events the menus of one popup tree share.
 */

const menuTreeEvents = new WeakMap();

/**
 * Returns the events the menus in the given popup tree share.
 */
function getMenuTreeEvents(tree) {
  let events = menuTreeEvents.get(tree);
  if (!events) {
    events = (0, _createEventEmitter.createEventEmitter)();
    menuTreeEvents.set(tree, events);
  }
  return events;
}