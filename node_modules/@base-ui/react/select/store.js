"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.selectors = exports.SelectStore = void 0;
var _itemEquality = require("../internals/itemEquality");
var _resolveValueLabel = require("../internals/resolveValueLabel");
var _store = require("../utils/popups/store");
var _isKeyboardOpen = require("../utils/isKeyboardOpen");
var _ValuePopupStore = require("../utils/popups/value-popup/ValuePopupStore");
/** What each item publishes through the list, in list order. */

/**
 * Non-reactive values shared with the select parts. Nothing here is observable through
 * `selectors`, so writing to a ref never notifies subscribers.
 */

const selectors = exports.selectors = {
  ..._ValuePopupStore.valuePopupSelectors,
  items: state => state.items,
  hasNullItemLabel: (state, enabled) => enabled && (0, _resolveValueLabel.hasNullItemLabel)(state.items),
  multiple: state => state.selectionMode === 'multiple',
  highlightItemOnHover: state => state.highlightItemOnHover,
  hasSelectedValue: state => {
    const {
      selectedValue,
      itemToStringValue
    } = state;
    if (selectedValue == null) {
      return false;
    }
    if (state.selectionMode === 'multiple' && Array.isArray(selectedValue)) {
      return selectedValue.length > 0;
    }
    return (0, _resolveValueLabel.stringifyAsValue)(selectedValue, itemToStringValue) !== '';
  },
  // `open` is the effective open state, so a controlled `open` prop counts.
  isActiveWhileOpen: (state, index) => _store.popupStoreSelectors.open(state) && state.activeIndex === index,
  isSelected: (state, itemValue) => {
    const comparer = state.isItemEqualToValue;
    const selectedValue = state.selectedValue;
    if (state.selectionMode === 'multiple') {
      return Array.isArray(selectedValue) && selectedValue.some(selectedItem => (0, _itemEquality.compareItemEquality)(itemValue, selectedItem, comparer));
    }

    // The value is the source of truth: a stale `selectedIndex` (e.g. the controlled
    // value changes while the popup is open, where the index sync is deferred) must not
    // keep a previously selected item marked as selected.
    return (0, _itemEquality.compareItemEquality)(itemValue, selectedValue, comparer);
  },
  keyboardOpen: state => state.keyboardOpen,
  navigateFromSelected: state => state.navigateFromSelected,
  inputProps: state => state.inputProps,
  highlightedItemId: state => state.highlightedItem?.id || undefined,
  itemRoot: state => state.itemRoot,
  scrollUpArrowVisible: state => state.scrollUpArrowVisible,
  scrollDownArrowVisible: state => state.scrollDownArrowVisible,
  hasScrollArrows: state => state.hasScrollArrows
};
class SelectStore extends _ValuePopupStore.ValuePopupStore {
  getAnchorElement(state) {
    return state.triggerElement;
  }

  // `selectedIndex` is derived from the published items and the selection anchor in the same
  // update that changes them, so every reader in a commit sees one consistent index.
  setState(newState) {
    const previous = this.state;
    // A value set as the popup opens, such as from `onOpenChange`, can land a render after it, so
    // the anchor freezes only once the open transition settles. A reopen during the exit
    // animation goes from `'ending'` straight to settled, without `'starting'`.
    const hasOpenTransitionSettled = _store.popupStoreSelectors.open(newState) && _store.popupStoreSelectors.transitionStatus(newState) === undefined;
    const selectionAnchor = hasOpenTransitionSettled ? newState.selectionAnchor : newState.selectedValue;
    const selectionInputsUnchanged = selectionAnchor === previous.selectionAnchor && newState.itemValues === previous.itemValues && newState.isItemEqualToValue === previous.isItemEqualToValue && newState.selectionMode === previous.selectionMode;
    if (selectionInputsUnchanged) {
      super.setState(newState);
      return;
    }
    const selectedIndex = (0, _itemEquality.findSelectionIndex)(newState.itemValues, selectionAnchor, newState.isItemEqualToValue, newState.selectionMode === 'multiple');
    super.setState({
      ...newState,
      selectionAnchor,
      selectedIndex
    });
  }
  prepareOpenChange(nextOpen, eventDetails) {
    return {
      ...super.prepareOpenChange(nextOpen, eventDetails),
      keyboardOpen: nextOpen && (0, _isKeyboardOpen.isKeyboardOpen)(eventDetails.reason, eventDetails.event)
    };
  }
  prepareUnmount() {
    return {
      activeIndex: null,
      openMethod: null,
      scrollUpArrowVisible: false,
      scrollDownArrowVisible: false
    };
  }
}
exports.SelectStore = SelectStore;