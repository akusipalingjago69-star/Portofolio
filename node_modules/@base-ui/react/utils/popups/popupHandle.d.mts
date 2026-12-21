import type { BaseUIChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import type { PopupTriggerMap } from "./popupTriggerMap.mjs";
/**
 * Minimal store contract exposed by popup handles to detached triggers.
 *
 * Detached triggers read `store` during render and subscribe to be notified when the handle switches
 * between its fallback store and a root's live store.
 *
 * @template HandleStore Store shape exposed to detached triggers.
 */
export interface PopupHandleStoreProvider<HandleStore> {
  /**
   * Store currently exposed by the handle.
   */
  readonly store: HandleStore;
  /**
   * Subscribes to changes of the exposed store pointer.
   *
   * @param listener Callback fired when the handle starts or stops pointing at a root store.
   * @returns Cleanup function that removes the listener.
   */
  subscribeStore(listener: () => void): () => void;
}
/**
 * Store shape holding a trigger registry, required by `BasePopupHandle.open` to resolve a trigger
 * element by id on both the attached root's store and the fallback store.
 */
export interface PopupHandleStoreWithTriggers {
  readonly context: {
    readonly triggerElements: PopupTriggerMap;
  };
}
/**
 * Store shape required by `BasePopupHandle.open`/`close`/`isOpen`.
 * Only the root-owned `Store` must implement it; the fallback `HandleStore` used while detached
 * does not need to satisfy this contract.
 */
export interface PopupHandleStoreWithOpen extends PopupHandleStoreWithTriggers {
  select(key: 'open'): boolean;
  setOpen(open: boolean, eventDetails: BaseUIChangeEventDetails<typeof REASONS.imperativeAction>): void;
}
/**
 * Shared implementation for popup handles that coordinate detached triggers with a mounted root.
 *
 * Subclasses can add component-specific methods such as `openWithPayload`, while this base class
 * owns `open`, `close`, `isOpen`, the fallback store, root store attachment stack, subscriber
 * notifications, and the development warning for overlapping roots.
 *
 * @template HandleStore Store shape exposed to detached triggers.
 * @template Store Root-owned store attached by the component root.
 * @template TriggerId Trigger ID type accepted by `open()`.
 */
export declare class BasePopupHandle<HandleStore extends PopupHandleStoreWithTriggers, Store extends HandleStore & PopupHandleStoreWithOpen, TriggerId extends string | null | undefined = string> {
  protected readonly fallbackStore: HandleStore;
  private readonly componentName;
  private readonly throwOnMissingTrigger;
  /**
   * Stores of every root currently using this handle, in attach order. A handle is meant to be used
   * by a single mounted root, but roots can transiently overlap (e.g. during an animated route
   * transition), so this stack lets `attachStore`'s cleanup restore the previous root instead of
   * leaving a still-mounted root uncontrollable when a newer overlapping root detaches first.
   */
  private readonly attachedStores;
  /**
   * Store of the root that currently controls the handle: the most recently attached one still
   * mounted, or `null` when no root is attached. Imperative methods are no-ops while this is `null`.
   */
  private attachedStoreValue;
  /**
   * Listeners notified when `attachedStore` changes, so detached triggers can follow the store pointer.
   */
  private readonly storeListeners;
  /**
   * Creates a handle backed by the store used while no root is attached.
   *
   * @param fallbackStore Inert, closed store handed to detached triggers while no root is attached,
   * so they can render and register without a mounted root. Triggers register into whichever store
   * `store` currently resolves to, so while detached they live in this store's trigger map and
   * migrate themselves to the root's store (and back) as it attaches/detaches.
   * @param componentName Component name used to prefix dev warnings, e.g. `'Menu'` produces
   * `MenuHandle.open()` in warning text.
   * @param throwOnMissingTrigger Whether `open(triggerId)` throws when no trigger with that id is
   * registered. Anchored popups (Menu, Popover, Tooltip, PreviewCard) need a trigger to anchor to,
   * so they throw; Dialog is not anchored and instead opens unassociated with a dev warning.
   */
  constructor(fallbackStore: HandleStore, componentName: string, throwOnMissingTrigger?: boolean);
  protected get attachedStore(): Store | null;
  /**
   * Sets the store that currently controls the handle and notifies subscribers when it changes, so
   * detached triggers re-render and migrate their registration to the new store.
   */
  private setActiveStore;
  /**
   * Opens the popup and associates it with the trigger with the given ID.
   * If the handle's `open()` accepts null, passing it opens the popup without an associated trigger.
   *
   * This method should only be called in an event handler or an effect (not during rendering).
   *
   * @param triggerId ID of the trigger to associate with the popup. The trigger must have this handle passed to its `handle` prop.
   */
  open(triggerId: TriggerId): void;
  /**
   * Closes the popup.
   *
   * This method should only be called in an event handler or an effect (not during rendering).
   */
  close(): void;
  /**
   * Whether the popup is currently open. Returns `false` while no root is attached to the handle.
   */
  get isOpen(): boolean;
  /**
   * Implementation of `open()` and override point for subclasses.
   * Opens the attached root's store and associates it with the trigger with the given ID, or a
   * no-op (with a dev warning) while no root is attached.
   *
   * When a trigger ID is given but no matching trigger is registered, anchored popups throw (see
   * `throwOnMissingTrigger`); otherwise the popup opens unassociated with a dev warning.
   *
   * @param triggerId ID of the trigger to associate with the popup, or `null`/`undefined` to open
   * without associating any trigger.
   */
  protected openByTrigger(triggerId: string | null | undefined): void;
  /**
   * Implementation of `close()` and override point for subclasses.
   * Closes the attached root's store, or a no-op (with a dev warning) while no root is attached.
   */
  protected closePopup(): void;
}