import type { BaseUIChangeEventDetails } from "../../../internals/createBaseUIEventDetails.mjs";
import { FloatingRootStore } from "./FloatingRootStore.mjs";
/**
 * What `useFloatingRootStore` syncs into its store.
 */
export interface UseFloatingRootStoreOptions {
  /**
   * Whether the popup is open. Positioning clears the anchor while the popup isn't mounted, and
   * syncs it in again only when `open` or `elements.anchor` changes, so `open` must follow
   * `mounted`.
   * @default false
   */
  open?: boolean | undefined;
  /**
   * Called when an interaction hook requests an open change.
   */
  onOpenChange?(open: boolean, eventDetails: BaseUIChangeEventDetails<string>): void;
  /**
   * The elements to sync into the store. A key left `undefined` keeps the store's current value.
   */
  elements?: {
    /**
     * The DOM element the popup is anchored to. To position against a virtual element, pass it
     * as `useAnchorPositioning`'s `anchor` instead.
     */
    anchor?: Element | null | undefined;
    /**
     * The popup's positioner element, or the popup itself when it has no positioner.
     */
    positionerElement?: HTMLElement | null | undefined;
  } | undefined;
  /**
   * The id of the popup's node in the popup tree, if it registers one.
   */
  nodeId?: string | undefined;
}
/**
 * Creates a `FloatingRootStore` for components that manage their open state without a popup
 * store. The open state, anchor and positioner element are synced into it from a layout effect
 * whenever they change; `onOpenChange` and the nesting flag are updated during render.
 */
export declare function useFloatingRootStore(options: UseFloatingRootStoreOptions): FloatingRootStore;