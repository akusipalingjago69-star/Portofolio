"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.dispatchOpenChange = dispatchOpenChange;
var _event = require("../event");
/**
 * Tells a popup's interaction hooks about an accepted open change: records the event that opened
 * it, then emits `openchange`.
 *
 * @param context The context of the interaction hooks' store.
 * @param open Whether the popup is open before the change.
 * @param newOpen Whether the popup is open after the change.
 * @param eventDetails Details about the event that caused the change.
 * @param triggerChanged Whether the change moves the open popup to another trigger.
 */
function dispatchOpenChange(context, open, newOpen, eventDetails, triggerChanged = false) {
  const event = eventDetails.event;

  // The open event tells hover logic a hover-open from a click-like open.
  if (!newOpen || !open || triggerChanged ||
  // Prevent a pending hover-open from overwriting a click-open event, while allowing
  // click events to upgrade a hover-open.
  event != null && (0, _event.isClickLikeEvent)(event)) {
    context.openEvent = newOpen ? event : undefined;
  }
  const details = {
    open: newOpen,
    reason: eventDetails.reason,
    nativeEvent: event,
    triggerElement: eventDetails.trigger
  };
  context.events.emit('openChange', details);
}