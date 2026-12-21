import type * as React from 'react';
import type { ItemReferenceSource } from "./itemReference.mjs";
/** The list that `ListFocus` moves focus in. `ListboxStore` is one. */
export interface ListFocusStore<E> extends ItemReferenceSource {
  readonly state: Readonly<{
    activeIndex: number | null;
    itemFocused: boolean;
    listElement: HTMLElement | null;
    disabled?: boolean | undefined;
  }>;
  readonly context: {
    readonly elementsRef: React.RefObject<Array<HTMLElement | null>>;
  };
  /** Highlights the item that is about to receive focus. */
  highlightItem: (index: number, event: E | undefined) => void;
  unhighlightItem: () => void;
  setActiveIndex: (index: number) => void;
  /** The item that receives focus when the list does. */
  getTabStopIndex: () => number;
}
/**
 * Decides where focus and the tab stop go in a list whose items come and go.
 *
 * When items are added, removed or reordered, focus and the tab stop follow the item they were
 * on. When the focused item stops rendering, the list holds focus in its place until the items
 * have registered again: the item takes it back when it rendered again, and otherwise focus
 * stays at its position, and the tab stop falls back to the item that receives focus by default.
 */
export declare class ListFocus<E = Event> {
  private readonly store;
  private pending;
  /** Whether the list received focus before any item was available to take it. */
  private awaitingItem;
  /** The position of the item that focus is being moved to, while its element takes focus. */
  private focusingIndex;
  constructor(store: ListFocusStore<E>);
  /** Moves focus to the item if it exists. */
  moveTo(index: number, event: E | undefined): boolean;
  /**
   * The list element received focus, such as from a label press, or from a press on a gap between
   * items. Focus passes on to the item that holds the tab stop. A press leaves the list where it's
   * scrolled to.
   */
  listFocused(fromPress: boolean): void;
  /** Whether the list holds focus for an item that stopped rendering. */
  isPending(): boolean;
  /** An item rendered. It takes focus when the list held it for that item. */
  itemMounted(element: HTMLElement | null, value: any): void;
  private focusElement;
  /**
   * The position of an item that is receiving focus. An item that moved when the items changed
   * can take focus before it renders with its new position, which `index` is then behind.
   */
  getFocusedIndex(index: number): number;
  /**
   * An item is about to stop rendering. When it has focus, the list takes it and holds it until
   * the item renders again, or another item takes its place.
   */
  itemUnmounting(element: HTMLElement | null, value: any): void;
  /** An item received focus, however it got there. */
  itemFocused(): void;
  /** Stops waiting for an item, such as when focus leaves the list. */
  cancel(): void;
  /**
   * The rendered items or the selection changed. Keeps the tab stop on an item that
   * exists: the item that receives focus by default while no item has focus, and the focused item
   * otherwise, wherever it moved to. `getIndex` returns the position of a rendered item's element.
   */
  itemsChanged(getIndex: (element: Element) => number | undefined): void;
  private getElement;
  /** The position of the item at `index`, or of the closest one before it, or `null`. */
  private findItemAtOrBefore;
  /** Looks up where a pending item is now, updating its remembered index. */
  private resolvePending;
}