import type * as React from 'react';
import type { Orientation } from "../../internals/types.mjs";
export type FilterKeyAction = /** Native text editing in the input; list navigation and parent handlers stay out of it. */
'edit'
/** The host's list navigation handles the key. */ | 'navigate'
/** A horizontal list is entered from the input with a vertical arrow. */ | 'enter-list'
/** The highlighted item handles the key, which opens or closes its submenu. */ | 'submenu'
/** The highlighted item is activated. */ | 'activate'
/** The key does nothing, not even its default action. */ | 'block'
/** The popup closes and focus returns to where it came from. */ | 'close'
/** The key belongs to an IME composition or leaves the popup (Tab). */ | 'ignore';
export interface FilterKeyContext {
  orientation: Orientation;
  rtl: boolean;
  /** Whether an item is highlighted. */
  hasActiveItem: boolean;
  /** Whether the highlighted item opens a submenu. */
  activeItemOpensSubmenu: boolean;
  /** Whether the input has text. */
  hasValue: boolean;
  /** Set by menus so cross-axis keys can navigate past the text boundary. */
  caretAtStart?: boolean | undefined;
  caretAtEnd?: boolean | undefined;
}
/**
 * Decides what a key does while the filter input owns the keyboard.
 */
export declare function getFilterKeyAction(event: React.KeyboardEvent, context: FilterKeyContext): FilterKeyAction;