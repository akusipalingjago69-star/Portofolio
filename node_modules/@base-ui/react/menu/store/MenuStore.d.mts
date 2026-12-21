import * as React from 'react';
import { Timeout } from '@base-ui/utils/useTimeout';
import type { InteractionType } from '@base-ui/utils/useEnhancedClickHandler';
import type { MenuParent, MenuRoot } from "../root/MenuRoot.mjs";
import { PopupTreeRegistry } from "../../utils/popups/tree/PopupTreeRegistry.mjs";
import type { HTMLProps } from "../../internals/types.mjs";
import type { AdaptiveOriginMiddleware } from "../../utils/popups/positioning/adaptiveOriginConstants.mjs";
import type { PopupStoreContext, PopupStoreState, PopupTriggerStoreKeys } from "../../utils/popups/store.mjs";
import { BasePopupStore } from "../../utils/popups/store.mjs";
export type State<Payload> = PopupStoreState<Payload> & {
  disabled: boolean;
  modal: boolean | undefined;
  openMethod: InteractionType | null;
  /** Whether the popup last opened from the keyboard or an assistive-technology press. */
  keyboardOpen: boolean;
  allowMouseEnter: boolean;
  highlightItemOnHover: boolean;
  parent: MenuParent;
  rootId: string | undefined;
  activeIndex: number | null;
  /** The `Menu.List` element, which takes the `menu` role from the popup when rendered. */
  listElement: HTMLElement | null;
  /**
   * Props a filter root adds to its triggers (dialog semantics and the key relay to the input).
   * Published by the filter implementation so a plain menu never bundles them.
   */
  filterTriggerProps: HTMLProps;
  /** List navigation props for the element that holds real focus under virtual focus. */
  inputProps: HTMLProps;
  /** Whether this menu's filter input has focus. */
  inputFocused: boolean;
  /** The element at `activeIndex` once the item list settles. Only virtual focus publishes it. */
  highlightedItem: HTMLElement | undefined;
  hoverEnabled: boolean;
  instantType: 'dismiss' | 'click' | 'group' | 'trigger-change' | undefined;
  openChangeReason: MenuRoot.ChangeEventReason | null;
  /** The tree the menu joins when no active trigger places it in one. */
  ownTree: PopupTreeRegistry;
  /**
   * The tree the active trigger sits in. A trigger outside any tree leaves the menu in its own
   * tree. Only `Menu.Trigger` reports one, so submenus and context menus stay where their Root
   * renders.
   */
  triggerTree: PopupTreeRegistry | null | undefined;
  /** The node the active trigger sits in, or `undefined` when no trigger reported one. */
  triggerParentNodeId: string | null | undefined;
  itemProps: HTMLProps;
  closeDelay: number;
  keyboardEventRelay: ((event: React.KeyboardEvent<any>) => void) | undefined;
  adaptiveOrigin: AdaptiveOriginMiddleware | undefined;
};
type Context = PopupStoreContext<MenuRoot.ChangeEventDetails> & {
  readonly positionerRef: React.RefObject<HTMLElement | null>;
  readonly popupRef: React.RefObject<HTMLElement | null>;
  readonly typingRef: React.RefObject<boolean>;
  readonly itemDomElements: React.RefObject<(HTMLElement | null)[]>;
  readonly itemLabels: React.RefObject<(string | null)[]>;
  /** Why the next `activeIndex` write happens, consumed by `onItemHighlighted` on commit. */
  highlightReason: MenuRoot.HighlightEventReason;
  /** The event that caused the next `activeIndex` write, reported along with `highlightReason`. */
  highlightEvent: Event | undefined;
  /** The item last committed as highlighted, kept in every menu so reasons compare against it. */
  reportedItem: HTMLElement | undefined;
  allowMouseUpTriggerRef: React.RefObject<boolean>;
  /** The element that holds real focus while virtual list navigation is active. */
  virtualFocusRef: React.RefObject<HTMLElement | null> | undefined;
  /** Whether a filterable menu's trigger was last pressed by a screen reader. */
  virtualPress?: boolean | undefined;
  readonly triggerFocusTargetRef: React.RefObject<HTMLElement | null>;
  readonly beforeTriggerFocusGuardRef: React.RefObject<HTMLElement | null>;
  readonly beforeContentFocusGuardRef: React.RefObject<HTMLElement | null>;
  /**
   * The event of the menu's last open change, unlike `openEvent`, which keeps the event of a
   * click open when a hover open follows. Cleared once the menu is closed.
   */
  lastOpenChangeEvent: Event | undefined;
  /**
   * Whether a touch click may close the menu. Some mobile browsers fire `focus` and then a delayed
   * `click` for one tap, so a focus-open briefly ignores touch clicks.
   */
  allowTouchToClose: boolean;
  readonly allowTouchToCloseTimeout: Timeout;
  /**
   * Returns the open state the `Menu.Root` last committed, which tells a repeated request apart.
   * Set only while the Root is mounted, so open changes requested while it isn't are dropped.
   */
  getCommittedOpenState: (() => MenuCommittedOpenState) | undefined;
};
/**
 * The open state a `Menu.Root` last committed.
 */
export interface MenuCommittedOpenState {
  open: boolean;
  activeTriggerElement: Element | null;
  openChangeReason: MenuRoot.ChangeEventReason | null;
}
declare const selectors: {
  open: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => boolean;
  mounted: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => boolean;
  transitionStatus: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => import("../../internals/useTransitionStatus.mjs").TransitionStatus;
  triggerCount: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => number;
  popupNodeId: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => string | undefined;
  preventUnmountingOnClose: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => boolean;
  payload: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => unknown;
  activeTriggerId: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => string | null;
  activeTriggerElement: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => Element | null;
  popupId: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => string | undefined;
  isTriggerActive: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }, triggerId: string | undefined) => boolean;
  isOpenedByTrigger: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }, triggerId: string | undefined) => boolean;
  isMountedByTrigger: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }, triggerId: string | undefined) => boolean;
  triggerProps: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }, isActive: boolean) => HTMLProps;
  triggerPopupId: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }, triggerId: string | undefined) => string | undefined;
  popupProps: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => HTMLProps;
  popupElement: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => HTMLElement | null;
  positionerElement: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => HTMLElement | null;
  defaultPopupId: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => string | undefined;
  anchorElement: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => Element | null;
  anchor: (state: {
    open: boolean;
    readonly openProp: boolean | undefined;
    mounted: boolean;
    transitionStatus: import("../../internals/useTransitionStatus.mjs").TransitionStatus;
    defaultPopupId: string | undefined;
    triggerCount: number;
    popupTree: PopupTreeRegistry | null;
    popupNodeId: string | undefined;
    popupParentNodeId: string | null;
    preventUnmountingOnClose: boolean;
    payload: unknown;
    activeTriggerId: string | null;
    activeTriggerElement: Element | null;
    anchorElement: Element | null;
    openedWithoutTrigger: boolean;
    openChangeReason: string | null;
    readonly triggerIdProp: string | null | undefined;
    popupElement: HTMLElement | null;
    positionerElement: HTMLElement | null;
    anchorOverride: import("../../utils/popups/types.mjs").ReferenceType | null;
    activeTriggerProps: HTMLProps;
    inactiveTriggerProps: HTMLProps;
    popupProps: HTMLProps;
  }) => import("../../utils/popups/types.mjs").ReferenceType | null;
  disabled: (state: State<unknown>) => boolean;
  modal: (state: State<unknown>) => boolean;
  openMethod: (state: State<unknown>) => InteractionType | null;
  keyboardOpen: (state: State<unknown>) => boolean;
  allowMouseEnter: (state: State<unknown>) => boolean;
  highlightItemOnHover: (state: State<unknown>) => boolean;
  parent: (state: State<unknown>) => MenuParent;
  rootId: (state: State<unknown>) => string | undefined;
  activeIndex: (state: State<unknown>) => number | null;
  listElement: (state: State<unknown>) => HTMLElement | null;
  /** The trigger's `aria-controls`: the list when one holds the `menu` role, else the popup. */
  triggerControlsId: (state: State<unknown>, triggerId: string | undefined) => string | undefined;
  filterTriggerProps: (state: State<unknown>) => HTMLProps;
  inputProps: (state: State<unknown>) => HTMLProps;
  webkitAriaSelected: (state: State<unknown>, highlighted: boolean) => true | undefined;
  highlightedItemId: (state: State<unknown>) => string | undefined;
  isActive: (state: State<unknown>, itemIndex: number) => boolean;
  highlightedWhileOpen: (state: State<unknown>, highlighted: boolean) => boolean;
  hoverEnabled: (state: State<unknown>) => boolean;
  instantType: (state: State<unknown>) => "click" | "dismiss" | "group" | "trigger-change" | undefined;
  lastOpenChangeReason: (state: State<unknown>) => "cancel-open" | "close-press" | "escape-key" | "focus-out" | "imperative-action" | "item-press" | "list-navigation" | "none" | "outside-press" | "sibling-open" | "trigger-focus" | "trigger-hover" | "trigger-press" | null;
  popupTree: (state: State<unknown>) => PopupTreeRegistry;
  popupParentNodeId: (state: State<unknown>) => string | null;
  itemProps: (state: State<unknown>) => HTMLProps;
  closeDelay: (state: State<unknown>) => number;
  adaptiveOrigin: (state: State<unknown>) => AdaptiveOriginMiddleware | undefined;
  keyboardEventRelay: (state: State<unknown>) => React.KeyboardEventHandler<any> | undefined;
};
type Selectors = typeof selectors;
/**
 * The store view that detached handle-backed triggers read from. Both the real `MenuStore` and the
 * inert fallback store satisfy it, so a trigger can read from whichever store the handle currently
 * exposes. Narrowed to the members a trigger actually uses — the trigger-data members plus `setOpen`
 * (called by the focus guards) — so the exposed surface can't bypass the open-change pipeline; on
 * the detached fallback store every one of these mutations is a no-op.
 */
export type MenuHandleStore<Payload> = Pick<MenuStore<Payload>, PopupTriggerStoreKeys | 'setOpen'>;
export declare class MenuStore<Payload> extends BasePopupStore<State<Payload>, Context, Selectors, MenuRoot.ChangeEventDetails> {
  constructor(initialState?: Partial<State<Payload>>, defaultPopupId?: string | undefined);
  /**
   * Registers the menu's node in the popup tree its location names, and moves the same node
   * whenever the location changes, so its snapshot follows it.
   * @returns A function that removes the node and stops following the location.
   */
  registerTreeNode(id: string): () => void;
  /**
   * Propagates changes of the parent menu's shared tree state to this store's subscribers.
   * The owning `Menu.Root` calls it from an effect so the parent store subscription is released
   * when the submenu unmounts.
   * @returns A function that removes the parent store subscription.
   */
  subscribeToParentMenu(): (() => void) | undefined;
  protected isOpenChangeIgnored(nextOpen: boolean, eventDetails: MenuRoot.ChangeEventDetails): boolean;
  protected getCloseTrigger(): Element | null;
  protected isCommittedSynchronously(): boolean;
  protected prepareOpenChange(nextOpen: boolean, eventDetails: MenuRoot.ChangeEventDetails): {
    keyboardOpen: boolean;
    instantType: "click" | "dismiss" | "group" | undefined;
  };
  protected prepareOpenPropChange(): {
    instantType: undefined;
  };
  protected prepareUnmount(): {
    allowMouseEnter: boolean;
  };
  setActiveIndex(activeIndex: number | null, reason: MenuRoot.HighlightEventReason, event?: Event | undefined): void;
  highlightItem(element: Element | null, reason: MenuRoot.HighlightEventReason, event?: Event | undefined): void;
}
/**
 * Creates the inert fallback store used by detached handle-backed triggers while no `Menu.Root` is
 * attached. It preserves a menu-specific trigger registry in context so detached triggers can
 * register before migrating to the live root store. `NullStore` supplies the no-op `setOpen`
 * alongside inert reads/writes, so a trigger can hand the store to focus-guard helpers that expect
 * `setOpen` without it ever taking effect while detached.
 */
export declare function createNullMenuStore<Payload>(): MenuHandleStore<Payload>;
export {};