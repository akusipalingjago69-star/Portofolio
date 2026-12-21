import { ReactStore } from '@base-ui/utils/store';
import type { PopupTreeRegistry } from "../tree/PopupTreeRegistry.mjs";
import type { PopupInteractionContext, PositioningInteractionStore, ReferenceType } from "../types.mjs";
import type { BaseUIChangeEventDetails } from "../../../internals/createBaseUIEventDetails.mjs";
import type { PopupTriggerMap } from "../popupTriggerMap.mjs";
import type { TransitionStatus } from "../../../internals/useTransitionStatus.mjs";
/**
 * The state of a `FloatingRootStore`, synced from the component that owns it.
 */
export interface FloatingRootState {
  /**
   * Whether the popup is open.
   */
  open: boolean;
  /**
   * The popup's open or close transition. Owners don't sync it, so it stays `undefined`.
   */
  transitionStatus: TransitionStatus | undefined;
  /**
   * The anchor element the owner passes, usually its trigger. Cleared while the popup isn't
   * mounted.
   */
  anchorElement: Element | null;
  /**
   * The popup's positioner element, or the popup itself when it has no positioner.
   */
  positionerElement: HTMLElement | null;
  /**
   * An anchor set explicitly, such as the cursor position of a popup that follows it.
   */
  anchorOverride: ReferenceType | null;
  /**
   * The popup's id unless its element sets one.
   */
  defaultPopupId: string | undefined;
  /**
   * The popup tree the popup belongs to or reads, if any.
   */
  popupTree: PopupTreeRegistry | null;
  /**
   * The id of the popup's own node in its popup tree. Only tree members have one.
   */
  popupNodeId: string | undefined;
  /**
   * The id of the node the popup is nested in, if any.
   */
  popupParentNodeId: string | null;
}
/**
 * The non-reactive context of a `FloatingRootStore`: what the interaction hooks share, plus the
 * owner's open change callback.
 */
export interface FloatingRootStoreContext extends PopupInteractionContext {
  /**
   * Called after an open change is dispatched to the interaction hooks, so the owner can update
   * its own open state.
   */
  onOpenChange: ((open: boolean, eventDetails: BaseUIChangeEventDetails<string>) => void) | undefined;
}
declare const selectors: {
  open: (state: FloatingRootState) => boolean;
  transitionStatus: (state: FloatingRootState) => TransitionStatus;
  anchorElement: (state: FloatingRootState) => Element | null;
  anchor: (state: FloatingRootState) => ReferenceType | null;
  positionerElement: (state: FloatingRootState) => HTMLElement | null;
  defaultPopupId: (state: FloatingRootState) => string | undefined;
  popupTree: (state: FloatingRootState) => PopupTreeRegistry | null;
  popupNodeId: (state: FloatingRootState) => string | undefined;
  popupParentNodeId: (state: FloatingRootState) => string | null;
};
interface FloatingRootStoreOptions {
  open: boolean;
  anchorElement: Element | null;
  positionerElement: HTMLElement | null;
  triggerElements: PopupTriggerMap;
  defaultPopupId: string | undefined;
  popupTree?: PopupTreeRegistry | null | undefined;
  popupNodeId?: string | undefined;
  popupParentNodeId?: string | null | undefined;
  onOpenChange: ((open: boolean, eventDetails: BaseUIChangeEventDetails<string>) => void) | undefined;
}
/**
 * An interaction store for components without a popup store: Navigation Menu and Toast. It holds
 * a copy of the open state, anchor and elements that its owner syncs in from a layout effect
 * whenever they change (see `useFloatingRootStore`), and reports open changes back through
 * `onOpenChange`.
 */
export declare class FloatingRootStore extends ReactStore<Readonly<FloatingRootState>, FloatingRootStoreContext, typeof selectors> implements PositioningInteractionStore {
  constructor(options: FloatingRootStoreOptions);
  /**
   * Emits the `openchange` event through the internal event emitter and calls the `onOpenChange` handler with the provided arguments.
   *
   * @param newOpen The new open state.
   * @param eventDetails Details about the event that triggered the open state change.
   */
  setOpen: (newOpen: boolean, eventDetails: BaseUIChangeEventDetails<string>) => void;
  /**
   * Forgets the anchor and elements positioning reads while the popup isn't mounted, so
   * positioning doesn't run for a `keepMounted` popup that is closed.
   */
  clearPositioning(): void;
}
export {};