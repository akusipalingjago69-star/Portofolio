import * as React from 'react';
import { ReactStore } from '@base-ui/utils/store';
import type { PopupEventMap, PopupEvents, PopupInteractionContext, ReferenceType } from "./types.mjs";
import type { PopupTreeRegistry } from "./tree/PopupTreeRegistry.mjs";
import type { TransitionStatus } from "../../internals/useTransitionStatus.mjs";
import { PopupTriggerMap } from "./popupTriggerMap.mjs";
import type { HTMLProps } from "../../internals/types.mjs";
import type { BaseUIChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
/**
 * State common to all popup stores.
 */
export type PopupStoreState<Payload> = {
  /**
   * Whether the popup is open (internal state).
   * When `openProp` is set, this holds the last open-change request since the prop last closed
   * the popup instead (see `useOpenStateTransitions`).
   */
  open: boolean;
  /**
   * Whether the popup is open (external prop).
   */
  readonly openProp: boolean | undefined;
  /**
   * Whether the popup should be mounted in the DOM.
   * This usually follows `open` but can be different during exit transitions.
   */
  mounted: boolean;
  /**
   * The current enter/exit transition status of the popup.
   */
  transitionStatus: TransitionStatus;
  /**
   * The popup's id unless its element sets one.
   */
  defaultPopupId: string | undefined;
  /**
   * Number of trigger elements currently registered for this popup.
   */
  triggerCount: number;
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
  /**
   * Whether to prevent unmounting the popup when closed.
   * Useful for interacting with JS animation libraries that control unmounting themselves.
   */
  preventUnmountingOnClose: boolean;
  /**
   * Optional payload set by the trigger.
   */
  payload: Payload | undefined;
  /**
   * ID of the currently active trigger.
   */
  activeTriggerId: string | null;
  /**
   * The currently active trigger DOM element.
   */
  activeTriggerElement: Element | null;
  /**
   * The last trigger element the popup was anchored to. Unlike `activeTriggerElement`, it is kept
   * once the popup unmounts, so the interaction hooks still recognize the trigger that the popup
   * last belonged to.
   */
  anchorElement: Element | null;
  /**
   * Whether the popup is open because of a request that deliberately carried no trigger, such as a
   * handle's `open(null)` or `openWithPayload()`. While set, a lone registered trigger is not
   * implicitly associated with the popup, so its trigger-owned state (such as `payload`) is not
   * forwarded. Reset by the Root once the popup is effectively closed.
   */
  openedWithoutTrigger: boolean;
  /**
   * The reason for the last accepted open change.
   */
  openChangeReason: string | null;
  /**
   * ID of the trigger (external prop).
   */
  readonly triggerIdProp: string | null | undefined;
  /**
   * The popup DOM element.
   */
  popupElement: HTMLElement | null;
  /**
   * The positioner DOM element.
   */
  positionerElement: HTMLElement | null;
  /**
   * A virtual anchor that overrides the active trigger, such as the cursor position of a tooltip
   * that follows it.
   */
  anchorOverride: ReferenceType | null;
  /**
   * Props to spread onto the active trigger element.
   */
  activeTriggerProps: HTMLProps;
  /**
   * Props to spread onto inactive trigger elements.
   */
  inactiveTriggerProps: HTMLProps;
  /**
   * Props to spread onto the popup element.
   */
  popupProps: HTMLProps;
};
export declare function createInitialPopupStoreState<Payload>(defaultPopupId?: string | undefined): PopupStoreState<Payload>;
export type PopupStoreContext<ChangeEventDetails> = PopupInteractionContext & {
  /**
   * Map of registered trigger elements.
   */
  readonly triggerElements: PopupTriggerMap;
  /**
   * Reference to the popup element.
   */
  readonly popupRef: React.RefObject<HTMLElement | null>;
  /**
   * Callback fired when the open state changes.
   */
  onOpenChange?: ((open: boolean, eventDetails: ChangeEventDetails) => void) | undefined;
  /**
   * Callback fired when the open state change animation completes.
   */
  onOpenChangeComplete: ((open: boolean) => void) | undefined;
  /**
   * Internal events for the interaction hooks, such as `openchange`.
   */
  readonly events: PopupEvents;
};
/**
 * Creates the context every popup store starts with, including what the interaction hooks share.
 */
export declare function createPopupStoreContext(): {
  popupRef: React.RefObject<HTMLElement | null>;
  triggerElements: PopupTriggerMap;
  onOpenChange: undefined;
  onOpenChangeComplete: undefined;
  events: import("./createEventEmitter.mjs").EventEmitter<PopupEventMap>;
};
type S = PopupStoreState<unknown>;
declare const activeTriggerIdSelector: (state: S) => string | null;
declare const openSelector: (state: S) => boolean;
declare const activeTriggerElementSelector: (state: S) => Element | null;
declare const popupIdSelector: (state: S) => string | undefined;
declare function triggerOwnsOpenPopup(state: S, triggerId: string | undefined): boolean;
export declare const popupStoreSelectors: {
  open: typeof openSelector;
  mounted: (state: S) => boolean;
  transitionStatus: (state: S) => TransitionStatus;
  triggerCount: (state: S) => number;
  popupTree: (state: S) => PopupTreeRegistry | null;
  popupNodeId: (state: S) => string | undefined;
  popupParentNodeId: (state: S) => string | null;
  preventUnmountingOnClose: (state: S) => boolean;
  payload: (state: S) => unknown;
  activeTriggerId: typeof activeTriggerIdSelector;
  activeTriggerElement: typeof activeTriggerElementSelector;
  popupId: typeof popupIdSelector;
  /**
   * Whether the trigger with the given ID was used to open the popup.
   */
  isTriggerActive: (state: S, triggerId: string | undefined) => boolean;
  /**
   * Whether the popup is open and was activated by a trigger with the given ID.
   */
  isOpenedByTrigger: typeof triggerOwnsOpenPopup;
  /**
   * Whether the popup is mounted and was activated by a trigger with the given ID.
   */
  isMountedByTrigger: (state: S, triggerId: string | undefined) => boolean;
  triggerProps: (state: S, isActive: boolean) => HTMLProps;
  /**
   * Popup id for the trigger that currently owns the open popup.
   */
  triggerPopupId: (state: S, triggerId: string | undefined) => string | undefined;
  popupProps: (state: S) => HTMLProps;
  popupElement: (state: S) => HTMLElement | null;
  positionerElement: (state: S) => HTMLElement | null;
  defaultPopupId: (state: S) => string | undefined;
  anchorElement: (state: S) => Element | null;
  anchor: (state: S) => ReferenceType | null;
};
export type PopupStoreSelectors = typeof popupStoreSelectors;
type PopupOpenState = Pick<PopupStoreState<unknown>, 'open' | 'preventUnmountingOnClose' | 'activeTriggerId' | 'activeTriggerElement' | 'openedWithoutTrigger'>;
export declare function createPopupOpenState(state: S, open: boolean, trigger: Element | undefined, preventUnmountOnClose: boolean): PopupOpenState;
/**
 * The change event details a popup passes to `onOpenChange`.
 */
export type PopupOpenChangeEventDetails = BaseUIChangeEventDetails<string> & {
  preventUnmountOnClose(): void;
};
/**
 * State a popup store commits along with an accepted open change, on top of the open state that
 * every popup commits.
 */
export type PopupOpenChangeState<State extends PopupStoreState<unknown>> = Partial<Omit<State, keyof PopupOpenState | 'openChangeReason'>>;
/**
 * State a popup store resets once its popup unmounts, on top of the fields every popup resets.
 */
export type PopupUnmountState<State extends PopupStoreState<unknown>> = Partial<Omit<State, PopupUnmountKey>>;
type PopupUnmountKey = 'activeTriggerId' | 'activeTriggerElement' | 'mounted' | 'preventUnmountingOnClose';
/**
 * The store of a popup Root. It holds the state every popup shares and runs every open change in
 * the same order:
 *
 * 1. A close request while the popup is closed is dropped, and `isOpenChangeIgnored` can drop any
 *    other change, before `onOpenChange` hears about it. A dropped close still cancels a pending
 *    hover open.
 * 2. `getCloseTrigger` can name the trigger a close request without one reports.
 * 3. `preventUnmountOnClose()` is added to the event details.
 * 4. `onOpenChange` is called and can cancel the change.
 * 5. A cancelled change goes no further.
 * 6. The interactions are notified.
 * 7. `prepareOpenChange` runs the store's own side effects and returns its extra state.
 * 8. One update commits the change, synchronously when `isCommittedSynchronously` says so. By
 *    default only hover changes are, and a store can turn that off, as Menu does.
 *
 * `onOpenChange` only hears about changes that can happen. A change the store would not commit
 * belongs in step 1, so it is dropped before it is reported. A controlled popup's last request
 * counts as its state until the `open` prop changes, so a close after an open the parent declined
 * without `cancel()` is still reported. A store can drop more in step 1 through
 * `isOpenChangeIgnored`, as Menu and Combobox do.
 *
 * Once the popup has finished closing and unmounts, `resetOnUnmount` clears what the open session
 * left behind, along with the store's own fields from `prepareUnmount`.
 *
 * Each popup store overrides only the steps where it differs.
 */
export declare abstract class BasePopupStore<State extends PopupStoreState<unknown>, Context extends PopupStoreContext<ChangeEventDetails>, Selectors extends Record<string, (state: Readonly<State>, ...args: any[]) => any>, ChangeEventDetails extends PopupOpenChangeEventDetails> extends ReactStore<Readonly<State>, Context, Selectors> {
  private openSession;
  private appliedOpenProp;
  setState(newState: Readonly<State>): void;
  /**
   * Whether the popup anchors to the trigger that opened it. A store that keeps its anchor in
   * `anchorElement` itself turns this off.
   */
  protected anchorsToActiveTrigger(): boolean;
  /**
   * Clears the anchor element and the anchor override. The trigger and positioner elements come
   * from the popup's own state, so they stay.
   */
  clearPositioning(): void;
  setOpen: (nextOpen: boolean, eventDetails: Omit<ChangeEventDetails, 'preventUnmountOnClose'>) => void;
  /**
   * Returns whether to drop an open change before `onOpenChange` hears about it.
   */
  protected isOpenChangeIgnored(_nextOpen: boolean, _eventDetails: ChangeEventDetails): boolean;
  /**
   * Returns the trigger to report for a close request that carries none: the trigger the popup is
   * open from.
   */
  protected getCloseTrigger(): Element | null | undefined;
  /**
   * Runs the store's own side effects for an accepted open change and returns the state to commit
   * with it.
   */
  protected prepareOpenChange(_nextOpen: boolean, _eventDetails: ChangeEventDetails): PopupOpenChangeState<State>;
  /**
   * Applies the controlled `open` prop. A prop that matches the last request is the parent
   * accepting it, so what the request committed stays. Any other change of the prop comes from the
   * parent alone: it drops the request and what the store keeps about it, such as why its
   * transition is instant. The prop a popup mounts with is not a change.
   */
  applyOpenProp(openProp: boolean | undefined): void;
  /**
   * Returns the state to reset when the `open` prop changes the popup without a matching request.
   */
  protected prepareOpenPropChange(): PopupOpenChangeState<State>;
  /**
   * Returns whether to commit an open change synchronously. Hover changes are, so
   * `node.getAnimations()` sees the new state.
   */
  protected isCommittedSynchronously(eventDetails: ChangeEventDetails): boolean;
  /**
   * Clears what the open session left behind once the popup has finished closing and unmounted.
   */
  resetOnUnmount(): void;
  /**
   * Runs the store's own cleanup once the popup has unmounted and returns the state to reset with
   * it.
   */
  protected prepareUnmount(): PopupUnmountState<State>;
}
/**
 * The `instantType` of a popup that opens on hover, such as a tooltip or a preview card. Opening on
 * focus and closing with the trigger or Escape skip the transition, and a hover change plays it.
 */
export declare function getHoverPopupInstantType(nextOpen: boolean, reason: string): {
  instantType?: 'dismiss' | 'focus' | undefined;
};
/**
 * Whether a press comes from the keyboard or assistive technology. Those produce `detail === 0`
 * clicks, while mouse-gesture clicks (including the drag-release click a menu item synthesizes)
 * carry `detail >= 1`.
 */
export declare function isKeyboardClick(reason: string | null, event: Event | undefined): boolean;
/**
 * The `instantType` of a popup that opens on press, such as a menu or a select. A keyboard press on
 * the trigger or an item, an arrow-key list navigation open, and a close with Escape or arrow-key
 * list navigation skip the transition.
 */
export declare function getPressPopupInstantType(nextOpen: boolean, reason: string | null, event: Event | undefined): 'click' | 'dismiss' | undefined;
/**
 * Store members a detached handle-backed trigger reads or invokes for trigger registration and data
 * forwarding. `set`/`update` are included only for trigger-count and trigger-data bookkeeping; on a
 * detached (inert) store they are intentionally no-ops, so a write through them is not guaranteed to
 * be durable. Component handle-store views Pick these from their concrete store (preserving its
 * context and selectors) and add any component-specific trigger-invoked members such as `setOpen`.
 */
export type PopupTriggerStoreKeys = 'context' | 'select' | 'set' | 'state' | 'update' | 'useState';
/**
 * The subset of a popup store that trigger registration and data forwarding rely on. Narrow enough
 * that an inert store can be passed while detached.
 */
export type PopupTriggerDataStore<State extends PopupStoreState<unknown>> = Pick<ReactStore<Readonly<State>, PopupStoreContext<never>, PopupStoreSelectors>, PopupTriggerStoreKeys>;
export {};