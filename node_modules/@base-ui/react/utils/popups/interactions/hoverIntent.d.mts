import type * as React from 'react';
import type { Delay, PopupInteractionStore } from "../types.mjs";
import type { PopupTreeRegistry } from "../tree/PopupTreeRegistry.mjs";
import type { HandleClose, HandleCloseContextBase, HandleCloseOptions } from "./useHoverShared.mjs";
type Latest<T> = {
  readonly current: T;
};
/**
 * Options of one trigger. Several triggers can share a popup, so each trigger passes its own
 * options with every call. Values behind `Latest` are read when they are needed, so a timer or
 * the safe polygon that runs later sees the trigger's latest props.
 */
export interface HoverIntentTriggerOptions {
  delay: Latest<Delay | (() => Delay)>;
  restMs: Latest<number | (() => number)>;
  handleClose: Latest<HandleClose | null>;
  enabled: Latest<boolean>;
  /**
   * Whether the last close was caused by hovering out of a trigger.
   */
  isHoverCloseActive: Latest<boolean>;
  triggerElementRef: Latest<Element | null>;
  mouseOnly: boolean;
  shouldOpen: () => boolean;
  getHandleCloseContext?: (() => HandleCloseContextBase | null) | undefined;
}
type PointerEventsScopeElement = HTMLElement | SVGSVGElement;
export interface OutsidePointerEventsElements {
  /**
   * The element whose pointer events are blocked.
   */
  scopeElement: PointerEventsScopeElement;
  triggerElement: HTMLElement | SVGSVGElement;
  positionerElement: HTMLElement;
}
/**
 * Decides when hovering opens and closes one popup: the open and close delays, rest detection,
 * the safe polygon between the trigger and the popup, and blocking pointer events outside them.
 *
 * Every popup with hover interactions has one, shared by all its triggers and its popup.
 * Get it with `getHoverIntent()`.
 */
declare class HoverIntent {
  private readonly store;
  /**
   * The pointer type of the latest trigger interaction.
   */
  pointerType: string | undefined;
  private interactedInside;
  private safePolygonHandler;
  private blockMouseMove;
  private blockedPointerEvents;
  private restTimeoutPending;
  private readonly openChangeTimeout;
  private readonly restTimeout;
  /**
   * The safe polygon options of the active trigger.
   */
  handleCloseOptions: HandleCloseOptions | undefined;
  constructor(store: PopupInteractionStore);
  private isClickLikeOpen;
  /**
   * Cancels a pending hover open: the open delay and rest detection.
   */
  cancelPendingOpen(): void;
  /**
   * Stops what the triggers have in flight when the popup closes: the safe polygon, both timers
   * and rest detection. Mouse movement can't open the popup until a trigger is entered again.
   */
  cancel(): void;
  /**
   * Forgets the interaction once the popup has closed.
   */
  reset(): void;
  /**
   * Removes the safe polygon's `mousemove` listener.
   */
  stopSafePolygon: () => void;
  /**
   * Blocks pointer events within `scopeElement`, except on the trigger and positioner elements,
   * so the pointer can travel to the popup without hovering anything else.
   * Takes over the scope element from another popup that blocks it.
   */
  blockOutsidePointerEvents(elements: OutsidePointerEventsElements): void;
  /**
   * Undoes `blockOutsidePointerEvents()`, unless another popup has taken over the scope element.
   */
  restoreOutsidePointerEvents: () => void;
  onTriggerMouseEnter(event: MouseEvent, options: HoverIntentTriggerOptions): void;
  onTriggerMouseLeave(event: MouseEvent, options: HoverIntentTriggerOptions): void;
  onTriggerMouseMove(event: React.MouseEvent, options: Pick<HoverIntentTriggerOptions, 'restMs' | 'mouseOnly' | 'shouldOpen'>): void;
  /**
   * Blocks pointer events outside the popup and its trigger while a hover-opened popup is open,
   * if the active trigger's safe polygon asks for it.
   * Returns whether pointer events were blocked.
   */
  blockOutsidePointerEventsForPopup(triggerElement: HTMLElement | SVGSVGElement, positionerElement: HTMLElement, tree: PopupTreeRegistry | null, parentId: string | null): boolean;
  onPopupMouseEnter(): void;
  onPopupMouseLeave(event: MouseEvent, closeDelay: number | (() => number)): void;
  onPopupPointerDown(event: PointerEvent): void;
  private closeWithDelay;
  private isOverInactiveTrigger;
}
/**
 * Returns the popup's `HoverIntent`, creating it on first use.
 */
export declare function getHoverIntent(store: PopupInteractionStore): HoverIntent;
export {};