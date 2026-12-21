"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxStore = void 0;
exports.getHighlightedIndex = getHighlightedIndex;
exports.selectors = void 0;
var _store = require("@base-ui/utils/store");
var _createBaseUIEventDetails = require("../internals/createBaseUIEventDetails");
var _listFocus = require("./utils/listFocus");
var _listSelection = require("./utils/listSelection");
var _renderedItems = require("./utils/renderedItems");
var _itemReference = require("./utils/itemReference");
/** The part of the state that the root owns and keeps in sync with its props. */

function getHighlightedIndex(state) {
  return state.itemFocused && !state.disabled ? state.activeIndex : null;
}
const selectors = exports.selectors = {
  id: state => state.id,
  labelId: state => state.labelId,
  multiple: state => state.multiple,
  value: state => state.value,
  isActive: (state, index) => state.activeIndex === index,
  isHighlighted: (state, index) => getHighlightedIndex(state) === index,
  isSelected: (state, itemValue) => (0, _listSelection.getSelectedValueSet)(state.value).has(itemValue),
  orientation: state => state.orientation,
  disabled: state => state.disabled
};
class ListboxStore extends _store.ReactStore {
  constructor(rootState) {
    super({
      ...rootState,
      labelId: undefined,
      activeIndex: null,
      itemFocused: false,
      listElement: null
    }, createInitialContext(), selectors);
  }

  /** The value, disabled state and label of each item, by position. */
  rendered = new _renderedItems.RenderedItems();

  /** The selection gestures. They commit the next selected values through `commitSelection`. */
  selection = new _listSelection.ListSelection(this);

  /** Moves focus to items, and keeps it in the list when the focused item stops rendering. */
  focus = new _listFocus.ListFocus(this);

  /**
   * Passes the next selected values to the root, even when they're the same as the current ones.
   */
  commitSelection(nextValue, reason, event) {
    const details = (0, _createBaseUIEventDetails.createChangeEventDetails)(reason, event);
    this.context.setValue(nextValue, details);
    return details;
  }

  /**
   * The item that receives focus when the list does: the first selected item, or the first item
   * that isn't disabled when nothing is selected, as the APG listbox pattern describes.
   */
  getTabStopIndex() {
    const {
      value
    } = this.state;
    let tabStopIndex = -1;
    if (value.length > 0) {
      const selectedValues = (0, _listSelection.getSelectedValueSet)(value);
      tabStopIndex = this.rendered.findIndex(itemValue => selectedValues.has(itemValue));
    }
    if (tabStopIndex !== -1) {
      return tabStopIndex;
    }
    const count = this.getCount();
    for (let index = 0; index < count; index += 1) {
      // A position without an item isn't one that can hold the tab stop.
      if (this.hasItemAt(index) && !this.rendered.isDisabled(index)) {
        return index;
      }
    }
    return 0;
  }
  itemsDirty = false;

  /** Record props immediately for typeahead, but recalculate the tab stop only once per commit. */
  itemPropsChanged(index, item, affectsTabStop) {
    this.rendered.set(index, item);
    if (affectsTabStop && !this.itemsDirty) {
      this.itemsDirty = true;
      this.context.requestItemSync();
    }
  }
  flushItemChanges() {
    if (this.itemsDirty) {
      this.syncRenderedItems();
    }
  }

  /**
   * Moves the tab stop without changing whether an item has focus, and records the event that
   * caused it, so `onItemHighlighted` can report the reason.
   */
  setActiveIndex(index, event) {
    this.updateWithEvent({
      activeIndex: index
    }, event);
  }

  /** Whether the item at a position is disabled, by the root or on its own. */
  isItemDisabled(index) {
    return this.state.disabled || this.rendered.isDisabled(index);
  }

  /** A press on an item, from a pointer or the keyboard. A disabled item ignores it. */
  pressItem(index, modifiers, event) {
    if (!this.isItemDisabled(index)) {
      this.selection.press(index, modifiers, event);
    }
  }

  /** The value of the item at a position. */
  getValueAt(index) {
    return this.rendered.valueAt(index);
  }

  /** Whether there's an item at a position. */
  hasItemAt(index) {
    return this.rendered.has(index);
  }

  /** How many items the list has. */
  getCount() {
    return this.rendered.size;
  }

  /**
   * The label of the item at a position, used by typeahead: the item's `label`, or else its
   * current text, which changes as the item renders other content.
   */
  getLabelAt(index) {
    return this.rendered.getLabel(index) ?? getItemText(this.context.elementsRef.current[index]);
  }

  /**
   * The position of a rendered item, given the position it rendered with. React 18 renders twice
   * in Strict Mode, which leaves a position guessed from the render order wrong until the list
   * corrects it, so the item's value locates it meanwhile.
   */
  getItemIndex(index, value) {
    const resolvedIndex = (0, _itemReference.resolveItemReference)(this, {
      index,
      value
    });
    return resolvedIndex === -1 ? index : resolvedIndex;
  }

  /** The position of the item with a value, or `-1`. */
  indexOfValue(value) {
    return this.rendered.indexOf(value);
  }

  /** Whether the list holds focus for an item that stopped rendering. */
  isHoldingFocus() {
    return this.state.activeIndex !== null && this.focus.isPending();
  }

  /** Executes a resolved keyboard command, coordinating focus and selection together. */
  runKeyCommand(command, event) {
    switch (command.type) {
      case 'move':
        if (command.focusOnly) {
          this.focus.moveTo(command.index, event);
        } else {
          this.navigateToItem(command.index, event);
        }
        break;
      case 'extend':
        {
          // The command extends from the item that has focus, so there is one.
          const range = this.selection.getKeyboardRange(this.state.activeIndex);
          this.focus.moveTo(command.index, event);
          this.selection.extendTo(command.index, range, event);
          break;
        }
      case 'selectRange':
        this.selection.selectRange(command.from, command.to, command.focusIndex, event);
        this.focus.moveTo(command.focusIndex, event);
        break;
      case 'selectAll':
        this.selection.selectAll(event);
        break;
      default:
    }
  }

  /** Moves focus to an item the user navigated to, such as by typing. */
  navigateToItem(index, event) {
    if (this.focus.moveTo(index, event) && this.state.activateOnFocus) {
      return this.selection.moveTo(index, event);
    }
    return undefined;
  }

  /** Passes focus from the list to its tab stop. */
  focusList() {
    this.focus.listFocused(this.context.pointerPressed);
  }

  /** Focus left the list. Cancels any pending handoff and updates highlight and tab stop. */
  leaveList(options, event) {
    this.focus.cancel();
    if (options.unhighlight) {
      this.unhighlightItem(event);
    }
    if (options.resetTabStop) {
      this.setActiveIndex(this.getTabStopIndex(), event);
    }
  }

  /** An item received DOM focus. */
  focusItem(index, value, event) {
    const focusedIndex = this.focus.getFocusedIndex(this.getItemIndex(index, value));
    this.highlightItem(focusedIndex, event);
    this.focus.itemFocused();
  }

  /**
   * Synchronizes the store with the rendered items and the selection.
   * Called from `CompositeList`'s `onMapChange` (with `map`) and when `value` changes.
   */
  syncRenderedItems(map) {
    if (map) {
      this.rendered.replaceAll(map.values());
    }
    if (process.env.NODE_ENV !== 'production' && (map || this.itemsDirty)) {
      this.rendered.reportDuplicates();
    }
    this.itemsDirty = false;
    this.focus.itemsChanged(element => map?.get(element)?.index);
    this.context.reportHighlightedItem?.();
  }

  /** An item rendered. It takes focus when the list held it for that item. */
  itemMounted(element, value) {
    this.focus.itemMounted(element, value);
  }

  /** An item is about to stop rendering. Holds focus in the list if it was focused. */
  itemUnmounting(element, value) {
    this.focus.itemUnmounting(element, value);
  }

  /** Highlights the item that has focus or is about to receive it. */
  highlightItem(index, event) {
    if (index !== this.state.activeIndex) {
      this.selection.endKeyboardRange();
    }
    this.updateWithEvent({
      activeIndex: index,
      itemFocused: true
    }, event);
  }

  /** Removes the highlight when focus leaves the items. */
  unhighlightItem(event) {
    this.updateWithEvent({
      itemFocused: false
    }, event);
  }

  /** Updates the state while `onItemHighlighted` can read the event that caused the change. */
  updateWithEvent(values, event) {
    this.context.highlightEvent = event;
    this.update(values);
    this.context.highlightEvent = undefined;
  }
}

/**
 * The text of an item as assistive technology reads it: without the content hidden from it, such
 * as a `Listbox.ItemIndicator`.
 */
exports.ListboxStore = ListboxStore;
function getItemText(element) {
  if (!element) {
    return null;
  }
  const text = element.querySelector('[aria-hidden="true"]') ? collectVisibleText(element) : element.textContent;
  return text.trim();
}
function collectVisibleText(node) {
  let text = '';
  node.childNodes.forEach(child => {
    if (child.nodeType === 3) {
      text += child.nodeValue;
    } else if (child.nodeType === 1 && child.getAttribute('aria-hidden') !== 'true') {
      text += collectVisibleText(child);
    }
  });
  return text;
}
function createInitialContext() {
  return {
    pointerPressed: false,
    requestItemSync: () => {},
    finishPreventedKeyDown: () => {},
    setValue: () => {},
    highlightEvent: undefined,
    reportHighlightedItem: undefined,
    elementsRef: {
      current: []
    }
  };
}