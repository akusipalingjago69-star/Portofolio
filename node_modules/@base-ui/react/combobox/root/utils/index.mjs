import { stringifyAsLabel } from "../../../internals/resolveValueLabel.mjs";
/**
 * Derives the default id assigned to `Combobox.Popup` when the input is rendered inside it.
 * Shared by the popup (which applies it) and the trigger (which references it via `aria-controls`)
 * so the convention only lives in one place.
 */
export function getComboboxPopupId(rootId) {
  return rootId == null ? undefined : `${rootId}-popup`;
}

/**
 * Enhanced filter using Intl.Collator for more robust string matching.
 * Uses the provided `itemToStringLabel` function if available, otherwise falls back to:
 * • When `item` is an object with a `value` property, that property is used.
 * • When `item` is a primitive (e.g. `string`), it is used directly.
 */
export function createCollatorItemFilter(collatorFilter, itemToStringLabel) {
  return (item, query) => {
    if (item == null) {
      return false;
    }
    return collatorFilter.contains(item, query, itemToStringLabel);
  };
}

/**
 * Whether `query` matches `selectedLabel` when surrounding whitespace on either side is ignored.
 */
export function matchesSelectedLabel(collatorFilter, selectedLabel, query) {
  const trimmedSelected = selectedLabel.trim();
  const trimmedQuery = query.trim();
  return trimmedSelected !== '' && trimmedSelected.length === trimmedQuery.length && collatorFilter.contains(trimmedSelected, trimmedQuery);
}

/**
 * Enhanced filter for single selection mode using Intl.Collator that shows all items
 * when query is empty or matches the current selection, making it easier to browse options.
 */
export function createSingleSelectionCollatorFilter(collatorFilter, itemToStringLabel, selectedValue) {
  return (item, query) => {
    if (item == null) {
      return false;
    }
    if (!query) {
      return true;
    }
    const selectedValueToString = itemToStringLabel?.selected ?? itemToStringLabel;
    const selectedString = selectedValue != null ? stringifyAsLabel(selectedValue, selectedValueToString) : '';

    // Handle case-insensitive matching consistently
    if (selectedString && matchesSelectedLabel(collatorFilter, selectedString, query)) {
      return true;
    }
    return collatorFilter.contains(item, query, itemToStringLabel);
  };
}