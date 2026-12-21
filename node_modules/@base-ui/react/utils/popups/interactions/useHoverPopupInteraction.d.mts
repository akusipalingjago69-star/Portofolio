import type { PopupInteractionStore } from "../types.mjs";
export type UseHoverPopupInteractionProps = {
  /**
   * Whether the Hook is enabled, including all internal Effects and event
   * handlers.
   * @default true
   */
  enabled?: boolean | undefined;
  /**
   * Waits for the specified time when the event listener runs before changing
   * the `open` state.
   * @default 0
   */
  closeDelay?: number | (() => number) | undefined;
};
/**
 * Provides hover interactions that should be attached to the popup's positioner element.
 */
export declare function useHoverPopupInteraction(store: PopupInteractionStore, parameters?: UseHoverPopupInteractionProps): void;