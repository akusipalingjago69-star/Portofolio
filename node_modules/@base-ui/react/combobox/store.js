"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.selectors = exports.ComboboxStore = void 0;
var _itemEquality = require("../internals/itemEquality");
var _resolveValueLabel = require("../internals/resolveValueLabel");
var _store = require("../utils/popups/store");
var _ValuePopupStore = require("../utils/popups/value-popup/ValuePopupStore");
/**
 * Non-reactive values shared with the combobox parts. Nothing here is observable through
 * `selectors`, so writing to a ref never notifies subscribers.
 */

const selectors = exports.selectors = {
  ..._ValuePopupStore.valuePopupSelectors,
  items: state => state.items,
  hasNullItemLabel: (state, enabled) => enabled ? (0, _resolveValueLabel.hasNullItemLabel)(state.items) : false,
  hasSelectionChips: state => {
    const selectedValue = state.selectedValue;
    return Array.isArray(selectedValue) && selectedValue.length > 0;
  },
  hasSelectedValue: state => {
    const {
      selectedValue,
      selectionMode
    } = state;
    if (selectedValue == null) {
      return false;
    }
    if (selectionMode === 'multiple' && Array.isArray(selectedValue)) {
      return selectedValue.length > 0;
    }
    return true;
  },
  inline: state => state.inline,
  isSelected: (state, itemValue) => {
    const comparer = state.isItemEqualToValue;
    const selectedValue = state.selectedValue;
    if (Array.isArray(selectedValue)) {
      return selectedValue.some(selectedItem => (0, _itemEquality.compareItemEquality)(itemValue, selectedItem, comparer));
    }
    return (0, _itemEquality.compareItemEquality)(itemValue, selectedValue, comparer);
  },
  listProps: state => state.listProps,
  inputProps: state => state.inputProps,
  itemRoot: state => state.itemRoot,
  popupElementId: state => state.popupElementId,
  inputElement: state => state.inputElement,
  inputGroupElement: state => state.inputGroupElement,
  // See `interactions`.
  interactionOpen: state => _store.popupStoreSelectors.open(state) || state.inline,
  // The shared selector hides the positioner while an opening popup mounts, which list navigation
  // reads as the list going away, resetting the highlight that typing just set.
  interactionPositionerElement: state => state.positionerElement,
  inputInsidePopup: state => state.inputInsidePopup,
  inputOwnsFormValue: state => state.inputOwnsFormValue,
  name: state => state.name,
  form: state => state.form,
  grid: state => state.grid,
  virtualized: state => state.virtualized,
  autoHighlight: state => state.autoHighlight,
  adaptiveOrigin: state => state.adaptiveOrigin
};
class ComboboxStore extends _ValuePopupStore.ValuePopupStore {
  /**
   * The store the interaction hooks read. An inline list renders for as long as it's in the tree,
   * so the hooks see it as open (`interactionOpen`) even while the open state is `false`. They also
   * see the positioner element for as long as it's in the DOM. Everything else is the store itself.
   */
  interactions = createInteractionView(this);

  // The input, or the trigger when the input is inside the popup.
  getAnchorElement(state) {
    return state.inputInsidePopup ? state.triggerElement : state.inputElement;
  }

  // The input requests an open on every keystroke and press; only an actual change is one.
  isOpenChangeIgnored(nextOpen) {
    return nextOpen === this.select('open');
  }
  prepareUnmount() {
    this.context.handleUnmount();
    return {};
  }
}
exports.ComboboxStore = ComboboxStore;
function createInteractionView(store) {
  const getKey = key => {
    if (key === 'open') {
      return 'interactionOpen';
    }
    return key === 'positionerElement' ? 'interactionPositionerElement' : key;
  };
  return {
    select: key => store.select(getKey(key)),
    useState: key => store.useState(getKey(key)),
    set: (key, value) => store.set(key, value),
    setOpen: store.setOpen,
    context: store.context,
    clearPositioning: () => store.clearPositioning()
  };
}