import type { TextDirection } from "../direction-context/DirectionContext.mjs";
export { stopEvent } from "../../utils/popups/event.mjs";
export { isIndexOutOfListBounds, isListIndexDisabled, findNonDisabledListIndex, getMaxListIndex, getMinListIndex } from "./listIndex.mjs";
export declare const ARROW_UP = "ArrowUp";
export declare const ARROW_DOWN = "ArrowDown";
export declare const ARROW_LEFT = "ArrowLeft";
export declare const ARROW_RIGHT = "ArrowRight";
export declare const HOME = "Home";
export declare const END = "End";
export declare const PAGE_UP = "PageUp";
export declare const PAGE_DOWN = "PageDown";
export declare const COMPOSITE_KEYS: Set<string>;
export declare const SHIFT: 'Shift';
export declare const MODIFIER_KEYS: readonly ["Shift", 'Control', 'Alt', 'Meta'];
export type ModifierKey = typeof MODIFIER_KEYS[number];
export declare function isNativeInput(element: EventTarget): element is HTMLElement & (HTMLInputElement | HTMLTextAreaElement);
export declare function scrollIntoViewIfNeeded(scrollContainer: HTMLElement | null, element: HTMLElement | null, direction: TextDirection, orientation: 'horizontal' | 'vertical' | 'both'): void;
/**
 * The element's layout offset from the ancestor's padding box. Measures both from the top of their
 * `offsetParent` chains, so it works whether or not the ancestor is positioned.
 */
export declare function getLayoutOffset(element: HTMLElement, ancestor: HTMLElement): {
  left: number;
  top: number;
};