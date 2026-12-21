export interface ListKey {
  key: string;
  /** The physical key, which stays the same on keyboard layouts that don't produce Latin letters. */
  code?: string | undefined;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}
export interface ListKeyContext {
  orientation: 'vertical' | 'horizontal';
  rtl: boolean;
  /** The index of the item that holds the tab stop. */
  currentIndex: number | null;
  /** How many items the list has. */
  count: number;
  multiple: boolean | 'opt-in';
  activateOnFocus: boolean;
  /** Whether the platform is macOS, which reserves Ctrl+Arrow and Cmd+Arrow. */
  mac: boolean;
}
export type ListKeyCommand =
/**
 * Moves focus to an item. With `focusOnly`, the user asked to move focus without it counting as
 * navigation that the selection can follow.
 */
{
  type: 'move';
  index: number;
  focusOnly: boolean;
}
/** Moves focus to an item and selects the range from the range anchor to it. */ | {
  type: 'extend';
  index: number;
}
/** Selects a range and moves focus to `focusIndex`, which also becomes the range anchor. */ | {
  type: 'selectRange';
  from: number;
  to: number;
  focusIndex: number;
} | {
  type: 'selectAll';
}
/** The list owns the key, but there's nothing to do, such as an arrow key at the end. */ | {
  type: 'none';
};
/**
 * Whether a key press is Option+Space on macOS, which toggles the focused item with multiple
 * selection. macOS reserves Ctrl+Space and Cmd+Space, and Option+Space types a non-breaking space,
 * so the physical key is matched.
 */
export declare function isMacToggleKey(key: ListKey, context: Pick<ListKeyContext, 'multiple' | 'mac'>): boolean;
/**
 * Resolves a key press on the list to what it does, following the APG listbox pattern.
 * Returns `null` for keys that the list doesn't handle.
 */
export declare function resolveListKeyCommand(key: ListKey, context: ListKeyContext): ListKeyCommand | null;