import { REASONS } from "../internals/reasons.mjs";
import { isKeyboardClick } from "./popups/store.mjs";

/**
 * Whether a popup opens from the keyboard, which lands focus in the popup. Arrow keys report
 * `list-navigation`; Enter and Space dispatch a click carrying no pointer detail.
 */
export function isKeyboardOpen(reason, event) {
  return reason === REASONS.listNavigation || isKeyboardClick(reason, event);
}