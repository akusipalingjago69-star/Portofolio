import * as React from 'react';
import type { ReactStore } from '@base-ui/utils/store';
import type { InteractionType } from '@base-ui/utils/useEnhancedClickHandler';
import type { BaseUIChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import type { PopupStoreState, PopupStoreContext, PopupStoreSelectors, popupStoreSelectors, PopupTriggerDataStore } from "./store.mjs";
/**
 * The props every popup Root shares.
 */
export interface PopupRootProps<Store extends PopupRootStore> {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: Store['context']['onOpenChange'] | undefined;
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  actionsRef?: React.RefObject<PopupRootActions | null> | undefined;
  triggerId?: string | null | undefined;
  defaultTriggerId?: string | null | undefined;
}
export interface PopupRootActions {
  unmount: () => void;
  close: () => void;
}
/**
 * The store state a popup Root derives from its props when it creates the store.
 */
export type PopupRootInitialState = Pick<PopupStoreState<unknown>, 'open' | 'openProp' | 'activeTriggerId' | 'triggerIdProp'>;
export interface UsePopupRootOptions {
  /**
   * Whether the popup closes when its active trigger unmounts.
   * @default false
   */
  closeOnActiveTriggerUnmount?: boolean | undefined;
  /**
   * Whether a popup that mounts already open still plays its enter transition.
   * See `useOpenStateTransitions`.
   * @default false
   */
  animateInitialOpen?: boolean | undefined;
  /**
   * Whether the popup renders as closed. Its open state in the store is left as it is.
   * @default false
   */
  disabled?: boolean | undefined;
  /**
   * Whether the Root creates the id of the popup's node in the popup tree. Its Positioner
   * registers the node under that id.
   * @default false
   */
  ownsTreeNode?: boolean | undefined;
}
/**
 * The popup store members a popup Root relies on.
 */
type PopupRootStore = ReactStore<PopupStoreState<unknown>, PopupStoreContext<never>, PopupStoreSelectors> & {
  setOpen(open: boolean, eventDetails: BaseUIChangeEventDetails<typeof REASONS.imperativeAction | typeof REASONS.none>): void;
  applyOpenProp(openProp: boolean | undefined): void;
  resetOnUnmount(): void;
};
/**
 * Runs what every popup Root does for its popup, in the order it needs: it creates the store,
 * syncs the controlled props and callbacks, keeps the active trigger current, runs the open and
 * close transitions, and exposes the `actionsRef` actions.
 *
 * @param props The props every popup Root shares.
 * @param createStore Builds the store exactly once, from the state the props describe and the
 *   default popup id. The store belongs to the Root, not to its handle: the handle attaches to it,
 *   so swapping the handle re-attaches rather than recreating state. The props only seed it;
 *   controlled props are synced after creation.
 * @param options What differs between popup Roots.
 * @returns The store, and the open and mounted state, payload and transition status it renders.
 */
export declare function usePopupRoot<Store extends PopupRootStore>(props: PopupRootProps<Store>, createStore: (initialState: PopupRootInitialState, defaultPopupId: string | undefined) => Store, options?: UsePopupRootOptions): {
  store: Store;
  open: boolean;
  mounted: boolean;
  payload: Store["state"]["payload"];
  transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
};
/**
 * `usePopupRoot` for a Root that supplies its own default popup id instead of a generated one.
 *
 * @param defaultPopupId The default popup id, or `undefined` to leave the popup without one.
 */
export declare function usePopupRootWithPopupId<Store extends PopupRootStore>(props: PopupRootProps<Store>, createStore: (initialState: PopupRootInitialState, defaultPopupId: string | undefined) => Store, defaultPopupId: string | undefined, options: UsePopupRootOptions): {
  store: Store;
  open: boolean;
  mounted: boolean;
  payload: Store["state"]["payload"];
  transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
};
/**
 * `usePopupRoot` for a popup that has a single anchor and no triggers to track, such as a Select
 * or a Combobox: it leaves out the trigger props and the active trigger.
 *
 * @param popupRef The element whose closing animations are awaited before the popup unmounts.
 *   Defaults to the store's `popupRef`.
 */
export declare function useSingleAnchorPopupRoot<Store extends PopupRootStore>(props: Omit<PopupRootProps<Store>, 'triggerId' | 'defaultTriggerId'>, createStore: (initialState: PopupRootInitialState, defaultPopupId: string | undefined) => Store, popupRef?: React.RefObject<HTMLElement | null>): {
  store: Store;
  open: boolean;
  transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
};
/**
 * Renders what a popup Root renders inside its context provider, in the order it needs:
 *
 * 1. The handle attachment, so its layout effect runs before its descendants' and they can call the
 *    handle during the Root's initial commit.
 * 2. The interactions.
 * 3. `children`, called with the payload when it's a function.
 *
 * It's a plain function rather than a component, so it adds no fiber.
 */
export declare function renderPopupRootChildren<Store, Payload>(parameters: {
  store: Store;
  handle: PopupRootStoreHandle<Store> | undefined;
  interactions?: React.ReactNode;
  children: React.ReactNode | PayloadChildRenderFunction<Payload>;
  payload: Payload | undefined;
}): React.JSX.Element;
export type PayloadChildRenderFunction<Payload> = (arg: {
  payload: Payload | undefined;
}) => React.ReactNode;
/**
 * The subset of a popup handle that a Root needs to bind its store to. Both the real handle classes
 * and any test double satisfy it.
 */
interface PopupRootStoreHandle<Store> {
  attachStore(store: Store): () => void;
}
/**
 * Keeps trigger registration state synchronized while the popup is open.
 *
 * When a popup opens without an explicit trigger id and exactly one trigger is registered, that
 * trigger is claimed as the active trigger, unless the open request deliberately carried no trigger
 * (`openedWithoutTrigger`). When the active trigger id is still registered but its
 * element changed, the active element is refreshed. When the active trigger id is missing from the
 * registry but the same element is still registered under a different id (e.g. the rendered trigger
 * carries its own DOM `id` that differs from Base UI's internal trigger id), the active id is
 * reassociated to the registered id instead of being treated as lost. When the active trigger
 * unregisters, the default path preserves existing ownership so non-closing popup families do not
 * silently claim a different trigger while staying open.
 *
 * If `closeOnActiveTriggerUnmount` is enabled, unregistering a previously resolved active trigger
 * requests a close after a microtask so a same-tick replacement trigger with the same id can
 * register first. An active trigger id that has not matched a registered trigger yet is treated as
 * pending and does not request a close.
 *
 * This should be called on the Root part.
 *
 * @param store The Store instance managing the popup state.
 * @param options Options for active trigger unmount behavior.
 */
export declare function useImplicitActiveTrigger<State extends PopupStoreState<unknown>>(store: PopupTriggerDataStore<State> & {
  setOpen(open: boolean, eventDetails: BaseUIChangeEventDetails<typeof REASONS.none>): void;
}, options?: {
  closeOnActiveTriggerUnmount?: boolean | undefined;
}): void;
export declare function usePopupRootSync<State extends PopupStoreState<unknown> & {
  openMethod: InteractionType | null;
}>(store: ReactStore<State, PopupStoreContext<never>, typeof popupStoreSelectors>, open: boolean): void;
export {};