"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.valuePopupSelectors = exports.ValuePopupStore = void 0;
var _store = require("../store");
/**
 * State common to popups that pick a value from a list of items: Select, Combobox and
 * Autocomplete.
 */

/**
 * Non-reactive values common to popups that pick a value from a list of items.
 */

const valuePopupSelectors = exports.valuePopupSelectors = {
  ..._store.popupStoreSelectors,
  id: state => state.id,
  labelId: state => state.labelId,
  itemToStringLabel: state => state.itemToStringLabel,
  isItemEqualToValue: state => state.isItemEqualToValue,
  selectedValue: state => state.selectedValue,
  selectionMode: state => state.selectionMode,
  forceMounted: state => state.forceMounted,
  openMethod: state => state.openMethod,
  instantType: state => state.instantType,
  activeIndex: state => state.activeIndex,
  selectedIndex: state => state.selectedIndex,
  isActive: (state, index) => state.activeIndex === index,
  triggerElement: state => state.triggerElement,
  listElement: state => state.listElement,
  popupSide: state => state.popupSide,
  // The popup anchors to the element the Root keeps in `anchorElement` rather than to the element
  // that opened it.
  anchor: state => state.anchorOverride ?? state.anchorElement,
  disabled: state => state.disabled,
  readOnly: state => state.readOnly,
  required: state => state.required,
  modal: state => state.modal
};

/**
 * The store of a popup that picks a value from a list of items. It has a single anchor (see
 * `getAnchorElement`) and no trigger registry.
 */
class ValuePopupStore extends _store.BasePopupStore {
  /**
   * Returns the element the popup belongs to, which the interaction hooks see as its anchor.
   */

  setState(newState) {
    const previous = this.state;
    // A press on another element and positioning both change `anchorElement`, so it's restored
    // whenever the anchor, the open state or the positioner changes. Deriving it here rather than
    // in an effect keeps it in the same commit as the change.
    const anchorElement = this.getAnchorElement(newState);
    if (anchorElement !== this.getAnchorElement(previous) || _store.popupStoreSelectors.open(newState) !== _store.popupStoreSelectors.open(previous) || newState.positionerElement !== previous.positionerElement) {
      super.setState({
        ...newState,
        anchorElement
      });
      return;
    }
    super.setState(newState);
  }
  anchorsToActiveTrigger() {
    return false;
  }
  prepareOpenChange(nextOpen, eventDetails) {
    // `State` is generic, so TypeScript can't see that `instantType` is one of its keys.
    return {
      instantType: (0, _store.getPressPopupInstantType)(nextOpen, eventDetails.reason, eventDetails.event)
    };
  }
  prepareOpenPropChange() {
    return {
      instantType: undefined
    };
  }
}
exports.ValuePopupStore = ValuePopupStore;