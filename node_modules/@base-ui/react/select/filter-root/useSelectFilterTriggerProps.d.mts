import type { HTMLProps } from "../../internals/types.mjs";
/**
 * The props a filterable select adds to its trigger: screen reader press tracking, and a relay of
 * list navigation and typing on the trigger to the input, which holds real focus while the popup
 * is open. Typing on the closed trigger selects a matching item, as in a plain select.
 * The trigger stays a combobox, but its popup is a dialog holding the input and the list.
 */
export declare function useSelectFilterTriggerProps(): HTMLProps;