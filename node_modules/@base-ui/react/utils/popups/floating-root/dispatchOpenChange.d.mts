import type { BaseUIChangeEventDetails } from "../../../internals/createBaseUIEventDetails.mjs";
import type { PopupInteractionContext } from "../types.mjs";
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
export declare function dispatchOpenChange(context: Pick<PopupInteractionContext, 'openEvent' | 'events'>, open: boolean, newOpen: boolean, eventDetails: BaseUIChangeEventDetails<string>, triggerChanged?: boolean): void;