import * as React from 'react';
import type { DisabledIndices } from "../../../internals/composite/listIndex.mjs";
export interface UseTypeaheadProps {
  /**
   * Returns the label of the item at an index, or `null` when it has none. Labels are read one at
   * a time, so a match near the active item doesn't read the rest.
   */
  getLabel: (index: number) => string | null;
  /**
   * Returns how many items there are.
   */
  getCount: () => number;
  /**
   * Returns the index of the active (focused or highlighted) item in the list. It's read when a
   * key is pressed, so the active item doesn't have to be known during render.
   */
  getActiveIndex: () => number | null;
  /**
   * Callback invoked with the matching index if found as the user types.
   */
  onMatch?: ((index: number, event: React.KeyboardEvent) => void) | undefined;
  /**
   * Optional list of item elements, by index.
   * When an element exists for an index, typeahead skips it if it is hidden by
   * `display: none`, `visibility: hidden|collapse`, other browser-reported
   * visibility checks, or native disabled state.
   */
  elementsRef?: React.RefObject<Array<HTMLElement | null>> | undefined;
  /**
   * Indices that are disabled, either as an array or a predicate (the same shape as
   * `useListNavigation`'s `disabledIndices`). Disabled items are skipped while matching,
   * so a single keypress advances to the next selectable item (matching native `<select>`
   * and arrow-key navigation). The explicit disabled check doesn't read `elementsRef`, so
   * consumers whose items stay mounted-but-hidden while closed can still skip disabled items
   * without passing `elementsRef`.
   */
  disabledIndices?: DisabledIndices | undefined;
  /**
   * Callback invoked with the current typing activity as the user types.
   */
  onTyping?: ((isTyping: boolean) => void) | undefined;
  /**
   * The number of milliseconds to wait before resetting the typed string.
   * @default 750
   */
  resetMs?: number | undefined;
  /**
   * The index of the selected item in the list, if available.
   * @default null
   */
  selectedIndex?: number | null | undefined;
  /**
   * Whether typing keys are stopped from reaching other handlers. Space is always stopped while
   * the user is typing.
   * @default false
   */
  stopTypingKeys?: boolean | undefined;
}
export interface UseTypeaheadReturnValue {
  /**
   * Handles a key press, matching the typed string against the list.
   */
  onKeyDown: (event: React.KeyboardEvent) => void;
  /** Whether a key would continue an existing search. */
  isTyping: () => boolean;
  /**
   * Ends the typing session, so the next key press starts a new search from the active item.
   */
  endSession: () => void;
  /**
   * Ends the typing session and forgets the last match.
   */
  reset: () => void;
}
/**
 * Matches items as the user types. Keys typed in quick succession build one search, which
 * starts from the item after the active one and resets after a pause. Typing the same letter
 * again cycles through the items that start with it.
 */
export declare function useTypeahead(props: UseTypeaheadProps): UseTypeaheadReturnValue;