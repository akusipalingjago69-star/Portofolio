import { createEventEmitter } from "../../utils/popups/createEventEmitter.mjs";

/**
 * The events the menus of one popup tree share.
 */

const menuTreeEvents = new WeakMap();

/**
 * Returns the events the menus in the given popup tree share.
 */
export function getMenuTreeEvents(tree) {
  let events = menuTreeEvents.get(tree);
  if (!events) {
    events = createEventEmitter();
    menuTreeEvents.set(tree, events);
  }
  return events;
}