import * as React from 'react';
import type { ElementProps, PopupInteractionStore } from "../types.mjs";
import type { UseTypeaheadProps } from "./useTypeahead.mjs";
export interface UsePopupTypeaheadProps extends Omit<UseTypeaheadProps, 'getLabel' | 'getCount' | 'getActiveIndex' | 'stopTypingKeys'> {
  /**
   * The index of the active (focused or highlighted) item in the list.
   */
  activeIndex: number | null;
  /**
   * A ref which contains all strings of the list items, by index.
   */
  listRef: React.RefObject<Array<string | null>>;
  /**
   * Whether the Hook is enabled, including all internal Effects and event
   * handlers.
   * @default true
   */
  enabled?: boolean | undefined;
}
/**
 * Typeahead for a popup and its trigger. While the popup is open, typing keys don't reach other
 * handlers. The typing session continues while focus moves between the trigger and the popup, and
 * resets when the popup opens or closes.
 * @see https://floating-ui.com/docs/useTypeahead
 */
export declare function usePopupTypeahead(store: PopupInteractionStore, props: UsePopupTypeaheadProps): ElementProps;