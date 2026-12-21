import { REASONS } from "../../internals/reasons.mjs";
import type { ListboxStore } from "../store.mjs";
/** Which modifiers were held during a press. */
export interface PressModifiers {
  shiftKey?: boolean | undefined;
  /** Ctrl, or Cmd on macOS. */
  ctrlKey?: boolean | undefined;
}
/** What caused a selection change. */
export type SelectionReason = typeof REASONS.itemPress | typeof REASONS.listNavigation;
/**
 * The selected values as a set, built once per `value` array, so that checking whether an item is
 * selected doesn't scan the selection.
 */
export declare function getSelectedValueSet(value: any[]): Set<any>;
type SelectionEvent = MouseEvent | KeyboardEvent;
interface KeyboardRange {
  anchorIndex: number;
  previousRange: any[] | null;
}
/**
 * The selection gestures of a list of options, as the APG listbox pattern describes them. Turns
 * presses and keyboard commands into the next selected values, and remembers the item that
 * Shift+press extends a range from.
 */
export declare class ListSelection {
  private readonly store;
  /** The last pressed or selected item, which Shift+press extends a range from. */
  private pressAnchor;
  /** The item that had focus when `pressAnchor` was last set or kept. */
  private anchorFocus;
  /** Enabled values in the last range. Filtering or reordering can change what's between its endpoints. */
  private activeRange;
  constructor(store: ListboxStore);
  /** A click, tap, or Enter/Space on an item. */
  press(index: number, modifiers: PressModifiers, event: SelectionEvent): void;
  /** Remembers the item at a position as an anchor. */
  private createAnchor;
  /** Where an anchor's item is now, or `null` when there's no anchor or its item is gone. */
  private resolveAnchor;
  /**
   * Where a range extended from the focused item starts: the anchor while focus is still on the
   * item that set or kept it, so Shift+Arrow continues a range, and the focused item once focus
   * has moved another way, such as by typing.
   */
  getKeyboardRange(focusedIndex: number): KeyboardRange;
  /** Moving focus ends Shift+Arrow continuation but keeps the anchor for Shift+press. */
  endKeyboardRange(): void;
  /** Moves the selection with keyboard focus, clearing it when focus lands on a disabled item. */
  moveTo(index: number, event: SelectionEvent): {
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
  /** Extends the keyboard range, keeping its anchor for Shift+press. */
  extendTo(index: number, range: KeyboardRange, event: SelectionEvent): void;
  /** Adds a range to the selection. `anchorIndex` is where the next Shift+press extends from. */
  selectRange(from: number, to: number, anchorIndex: number, event: SelectionEvent): void;
  /** Disabled items keep their state: the selected ones stay selected, and the others aren't. */
  selectAll(event: SelectionEvent): void;
}
export {};