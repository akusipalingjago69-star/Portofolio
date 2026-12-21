import type * as React from 'react';
import { ReactStore } from '@base-ui/utils/store';
import type { ListboxRoot } from "./root/ListboxRoot.mjs";
import type { ListKeyCommand } from "./utils/listKeyCommand.mjs";
import type { PressModifiers, SelectionReason } from "./utils/listSelection.mjs";
import type { RenderedItem } from "./utils/renderedItems.mjs";
export type State = {
  id: string | undefined;
  labelId: string | undefined;
  /** `'opt-in'` when pressing an item without a modifier replaces the selection. */
  multiple: boolean | 'opt-in';
  activateOnFocus: boolean;
  /** The selected values. An array even when `multiple` is `false`. */
  value: any[];
  /** The item that holds the tab stop. It stays set when focus leaves the list. */
  activeIndex: number | null;
  /** Whether an item has focus. Only then is the active item highlighted. */
  itemFocused: boolean;
  listElement: HTMLElement | null;
  orientation: 'vertical' | 'horizontal';
  disabled: boolean;
};
/** The part of the state that the root owns and keeps in sync with its props. */
type RootState = Pick<State, 'id' | 'multiple' | 'activateOnFocus' | 'value' | 'orientation' | 'disabled'>;
export type Context = {
  /** Whether a pointer press is passing focus from the list to an item. */
  pointerPressed: boolean;
  setValue: (nextValue: any[], eventDetails: ListboxRoot.ChangeEventDetails) => void;
  /** The event that caused the current `activeIndex` update, read by `onItemHighlighted`. */
  highlightEvent: Event | undefined;
  /**
   * Reports the highlighted item to `onItemHighlighted` when it changed. Called once the rendered
   * items have registered, which a report made while they change waits for.
   */
  reportHighlightedItem: (() => void) | undefined;
  /** Schedules a single list render when item props change independently of the list. */
  requestItemSync: () => void;
  /** Runs list-level keydown cleanup after an item handles a key with `preventBaseUIHandler()`. */
  finishPreventedKeyDown: () => void;
  /** The rendered items' elements, by position. */
  elementsRef: React.RefObject<Array<HTMLElement | null>>;
};
export declare function getHighlightedIndex(state: State): number | null;
export declare const selectors: {
  id: (state: State) => string | undefined;
  labelId: (state: State) => string | undefined;
  multiple: (state: State) => "opt-in" | boolean;
  value: (state: State) => any[];
  isActive: (state: State, index: number) => boolean;
  isHighlighted: (state: State, index: number) => boolean;
  isSelected: (state: State, itemValue: any) => boolean;
  orientation: (state: State) => "horizontal" | "vertical";
  disabled: (state: State) => boolean;
};
export declare class ListboxStore extends ReactStore<Readonly<State>, Context, typeof selectors> {
  constructor(rootState: RootState);
  /** The value, disabled state and label of each item, by position. */
  private rendered;
  /** The selection gestures. They commit the next selected values through `commitSelection`. */
  private selection;
  /** Moves focus to items, and keeps it in the list when the focused item stops rendering. */
  private focus;
  /**
   * Passes the next selected values to the root, even when they're the same as the current ones.
   */
  commitSelection(nextValue: any[], reason: SelectionReason, event: MouseEvent | KeyboardEvent): {
    reason: "item-press";
    event: KeyboardEvent | MouseEvent | PointerEvent;
    cancel: () => void;
    allowPropagation: () => void;
    isCanceled: boolean;
    isPropagationAllowed: boolean;
    trigger: Element | undefined;
  } | {
    reason: "list-navigation";
    event: KeyboardEvent;
    cancel: () => void;
    allowPropagation: () => void;
    isCanceled: boolean;
    isPropagationAllowed: boolean;
    trigger: Element | undefined;
  };
  /**
   * The item that receives focus when the list does: the first selected item, or the first item
   * that isn't disabled when nothing is selected, as the APG listbox pattern describes.
   */
  getTabStopIndex(): number;
  private itemsDirty;
  /** Record props immediately for typeahead, but recalculate the tab stop only once per commit. */
  itemPropsChanged(index: number, item: RenderedItem, affectsTabStop: boolean): void;
  flushItemChanges(): void;
  /**
   * Moves the tab stop without changing whether an item has focus, and records the event that
   * caused it, so `onItemHighlighted` can report the reason.
   */
  setActiveIndex(index: number | null, event?: Event): void;
  /** Whether the item at a position is disabled, by the root or on its own. */
  isItemDisabled(index: number): boolean;
  /** A press on an item, from a pointer or the keyboard. A disabled item ignores it. */
  pressItem(index: number, modifiers: PressModifiers, event: MouseEvent | KeyboardEvent): void;
  /** The value of the item at a position. */
  getValueAt(index: number): any;
  /** Whether there's an item at a position. */
  hasItemAt(index: number): boolean;
  /** How many items the list has. */
  getCount(): number;
  /**
   * The label of the item at a position, used by typeahead: the item's `label`, or else its
   * current text, which changes as the item renders other content.
   */
  getLabelAt(index: number): string | null;
  /**
   * The position of a rendered item, given the position it rendered with. React 18 renders twice
   * in Strict Mode, which leaves a position guessed from the render order wrong until the list
   * corrects it, so the item's value locates it meanwhile.
   */
  private getItemIndex;
  /** The position of the item with a value, or `-1`. */
  indexOfValue(value: any): number;
  /** Whether the list holds focus for an item that stopped rendering. */
  isHoldingFocus(): boolean;
  /** Executes a resolved keyboard command, coordinating focus and selection together. */
  runKeyCommand(command: ListKeyCommand, event: KeyboardEvent): void;
  /** Moves focus to an item the user navigated to, such as by typing. */
  navigateToItem(index: number, event: KeyboardEvent): {
    reason: "item-press";
    event: KeyboardEvent | MouseEvent | PointerEvent;
    cancel: () => void;
    allowPropagation: () => void;
    isCanceled: boolean;
    isPropagationAllowed: boolean;
    trigger: Element | undefined;
  } | {
    reason: "list-navigation";
    event: KeyboardEvent;
    cancel: () => void;
    allowPropagation: () => void;
    isCanceled: boolean;
    isPropagationAllowed: boolean;
    trigger: Element | undefined;
  } | undefined;
  /** Passes focus from the list to its tab stop. */
  focusList(): void;
  /** Focus left the list. Cancels any pending handoff and updates highlight and tab stop. */
  leaveList(options: {
    unhighlight: boolean;
    resetTabStop: boolean;
  }, event: Event): void;
  /** An item received DOM focus. */
  focusItem(index: number, value: any, event: FocusEvent): void;
  /**
   * Synchronizes the store with the rendered items and the selection.
   * Called from `CompositeList`'s `onMapChange` (with `map`) and when `value` changes.
   */
  syncRenderedItems(map?: Map<Element, RenderedItem & {
    index: number;
  }>): void;
  /** An item rendered. It takes focus when the list held it for that item. */
  itemMounted(element: HTMLElement | null, value: any): void;
  /** An item is about to stop rendering. Holds focus in the list if it was focused. */
  itemUnmounting(element: HTMLElement | null, value: any): void;
  /** Highlights the item that has focus or is about to receive it. */
  highlightItem(index: number, event?: Event): void;
  /** Removes the highlight when focus leaves the items. */
  unhighlightItem(event?: Event): void;
  /** Updates the state while `onItemHighlighted` can read the event that caused the change. */
  private updateWithEvent;
}
export {};