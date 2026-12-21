import type { ListboxStore } from "../store.js";
import type { ListboxRoot } from "../root/ListboxRoot.js";
/**
 * Calls `onItemHighlighted` when the highlighted item changes.
 *
 * Resolves the highlighted item's value and derives the reason from the event recorded by the store.
 */
export declare function useHighlightChangeNotifier<Value>(params: {
  store: ListboxStore;
  onItemHighlighted: ((highlightedValue: Value | undefined, eventDetails: ListboxRoot.HighlightEventDetails) => void) | undefined;
}): void;