import type { ElementProps, PopupInteractionStore } from "../types.mjs";
type PressType = 'intentional' | 'sloppy';
export interface UseDismissProps {
  /**
   * Whether the Hook is enabled, including all internal Effects and event
   * handlers.
   * @default true
   */
  enabled?: boolean | undefined;
  /**
   * Whether to dismiss the floating element upon pressing the `esc` key.
   * @default true
   */
  escapeKey?: boolean | undefined;
  /**
   * Whether to dismiss the floating element upon pressing the reference
   * element. You likely want to ensure the `move` option in the `useHover()`
   * Hook has been disabled when this is in use.
   *
   * A lazy getter invoked when handling reference press events.
   * @default false
   */
  referencePress?: (() => boolean) | undefined;
  /**
   * Decides whether a press outside of the floating element dismisses it. Every outside press
   * does by default.
   * If you have another element, like a toast, that is rendered outside the
   * floating element's React tree and don't want the floating element to close
   * when pressing it, you can guard the check like so:
   * ```jsx
   * useDismiss(context, {
   *   outsidePress: (event) => !event.target.closest('.toast'),
   * });
   * ```
   */
  outsidePress?: ((event: MouseEvent | TouchEvent) => boolean) | undefined;
  /**
   * The type of event to use to determine an outside "press".
   * - `intentional` dismisses on an outside `click` whose press began while the floating element was open, ignoring the trailing click of a press that started before it opened. Touch requires minimal `touchmove`s, and press-less clicks (keyboard, assistive technology) are always accepted.
   * - `sloppy` fires on `pointerdown` for mouse, while for touch it fires on `touchend` (within 1 second) or while scrolling away after `touchstart`.
   */
  outsidePressEvent?: PressType | {
    mouse: PressType;
    touch: PressType;
  } | (() => PressType | {
    mouse: PressType;
    touch: PressType;
  }) | undefined;
  /**
   * Determines whether event listeners bubble upwards through a tree of
   * floating elements. A boolean applies to both the Escape key and outside presses. By default,
   * and with the object form, outside presses bubble and the Escape key bubbles only when
   * `escapeKey` is `true`.
   * `escapeKey` also determines whether an Escape that reaches the document, rather than a
   * floating element, propagates to floating elements opened earlier, even when they share no
   * `PopupTree`.
   */
  bubbles?: boolean | {
    escapeKey?: boolean | undefined;
  } | undefined;
}
/**
 * Closes the floating element when a dismissal is requested — by default, when
 * the user presses the `escape` key or outside of the floating element.
 * @see https://floating-ui.com/docs/useDismiss
 */
export declare function useDismiss(store: PopupInteractionStore, props?: UseDismissProps): ElementProps;
export {};