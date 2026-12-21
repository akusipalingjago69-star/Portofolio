"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListSelection = void 0;
exports.getSelectedValueSet = getSelectedValueSet;
var _reasons = require("../../internals/reasons");
var _itemReference = require("./itemReference");
/** Which modifiers were held during a press. */

/** What caused a selection change. */

const selectedValueSets = new WeakMap();

/**
 * The selected values as a set, built once per `value` array, so that checking whether an item is
 * selected doesn't scan the selection.
 */
function getSelectedValueSet(value) {
  let set = selectedValueSets.get(value);
  if (!set) {
    set = new Set(value);
    selectedValueSets.set(value, set);
  }
  return set;
}
/**
 * The selection gestures of a list of options, as the APG listbox pattern describes them. Turns
 * presses and keyboard commands into the next selected values, and remembers the item that
 * Shift+press extends a range from.
 */
class ListSelection {
  /** The last pressed or selected item, which Shift+press extends a range from. */
  pressAnchor = null;

  /** The item that had focus when `pressAnchor` was last set or kept. */
  anchorFocus = null;

  /** Enabled values in the last range. Filtering or reordering can change what's between its endpoints. */
  activeRange = null;
  constructor(store) {
    this.store = store;
  }

  /** A click, tap, or Enter/Space on an item. */
  press(index, modifiers, event) {
    const {
      shiftKey = false,
      ctrlKey = false
    } = modifiers;
    const {
      store
    } = this;
    const {
      multiple,
      value
    } = store.state;
    let nextValue;
    let nextAnchor = index;
    let nextRange = null;
    if (shiftKey && multiple) {
      // Before the first press, extend from the item that receives focus on Tab.
      const anchor = this.resolveAnchor(this.pressAnchor);
      nextAnchor = anchor ?? store.getTabStopIndex();
      const range = enabledValuesBetween(store, nextAnchor, index);
      if (ctrlKey) {
        // Ctrl+Shift+click only adds to the selection.
        nextValue = addRange(value, range);
      } else {
        nextRange = range;
        nextValue = resizeRange(store, anchor === null ? null : this.activeRange, range);
      }
      // A press that changes nothing mustn't start or reset the active range.
      if (nextValue === value) {
        return;
      }
    } else if (multiple === true || multiple === 'opt-in' && ctrlKey) {
      // `multiple` toggles on every press; opt-in mode toggles with Ctrl/Cmd.
      nextValue = toggle(value, store, index);
    } else {
      nextValue = select(value, store, index);
    }

    // A rejected change leaves the anchor where it was, with the selection it belongs to.
    if (this.store.commitSelection(nextValue, _reasons.REASONS.itemPress, event).isCanceled) {
      return;
    }
    this.pressAnchor = this.createAnchor(nextAnchor);
    this.anchorFocus = this.createAnchor(index);
    this.activeRange = nextRange;
  }

  /** Remembers the item at a position as an anchor. */
  createAnchor(index) {
    return (0, _itemReference.createItemReference)(this.store, index);
  }

  /** Where an anchor's item is now, or `null` when there's no anchor or its item is gone. */
  resolveAnchor(anchor) {
    if (anchor === null) {
      return null;
    }
    const index = (0, _itemReference.resolveItemReference)(this.store, anchor);
    return index === -1 ? null : index;
  }

  /**
   * Where a range extended from the focused item starts: the anchor while focus is still on the
   * item that set or kept it, so Shift+Arrow continues a range, and the focused item once focus
   * has moved another way, such as by typing.
   */
  getKeyboardRange(focusedIndex) {
    const pressIndex = this.resolveAnchor(this.pressAnchor);
    const continuing = pressIndex !== null && this.resolveAnchor(this.anchorFocus) === focusedIndex;
    return {
      anchorIndex: continuing ? pressIndex : focusedIndex,
      previousRange: continuing ? this.activeRange : null
    };
  }

  /** Moving focus ends Shift+Arrow continuation but keeps the anchor for Shift+press. */
  endKeyboardRange() {
    this.anchorFocus = null;
  }

  /** Moves the selection with keyboard focus, clearing it when focus lands on a disabled item. */
  moveTo(index, event) {
    const {
      store
    } = this;
    let nextValue;
    if (store.isItemDisabled(index)) {
      // The root tracks an empty single selection as [null].
      nextValue = store.state.multiple ? [] : [null];
    } else {
      nextValue = select(store.state.value, store, index);
    }
    const details = store.commitSelection(nextValue, _reasons.REASONS.listNavigation, event);
    if (!details.isCanceled) {
      this.pressAnchor = this.createAnchor(index);
      this.anchorFocus = this.pressAnchor;
      this.activeRange = null;
    }
    return details;
  }

  /** Extends the keyboard range, keeping its anchor for Shift+press. */
  extendTo(index, range, event) {
    const {
      store
    } = this;
    const {
      anchorIndex,
      previousRange
    } = range;
    const nextRange = enabledValuesBetween(store, anchorIndex, index);
    const nextValue = resizeRange(store, previousRange, nextRange);
    if (store.commitSelection(nextValue, _reasons.REASONS.listNavigation, event).isCanceled) {
      return;
    }
    this.pressAnchor = this.createAnchor(anchorIndex);
    this.anchorFocus = this.createAnchor(index);
    this.activeRange = nextRange;
  }

  /** Adds a range to the selection. `anchorIndex` is where the next Shift+press extends from. */
  selectRange(from, to, anchorIndex, event) {
    const {
      store
    } = this;
    if (store.commitSelection(addRange(store.state.value, enabledValuesBetween(store, from, to)), _reasons.REASONS.listNavigation, event).isCanceled) {
      return;
    }
    this.pressAnchor = this.createAnchor(anchorIndex);
    this.anchorFocus = this.createAnchor(anchorIndex);
    this.activeRange = null;
  }

  /** Disabled items keep their state: the selected ones stay selected, and the others aren't. */
  selectAll(event) {
    const {
      store
    } = this;
    const selected = getSelectedValueSet(store.state.value);
    const count = store.getCount();
    const nextValue = [];
    for (let i = 0; i < count; i += 1) {
      const itemValue = store.getValueAt(i);
      if (itemValue !== undefined && (!store.isItemDisabled(i) || selected.has(itemValue))) {
        nextValue.push(itemValue);
      }
    }
    if (!this.store.commitSelection(nextValue, _reasons.REASONS.listNavigation, event).isCanceled) {
      this.activeRange = null;
    }
  }
}

/** The value of an item that can be selected, or `undefined` when it's disabled or missing. */
exports.ListSelection = ListSelection;
function enabledValueAt(store, index) {
  const itemValue = store.getValueAt(index);
  return itemValue === undefined || store.isItemDisabled(index) ? undefined : itemValue;
}

/** The values of the items between two positions that can be selected. */
function enabledValuesBetween(store, from, to) {
  const values = [];
  const end = Math.max(from, to);
  for (let i = Math.min(from, to); i <= end; i += 1) {
    const itemValue = enabledValueAt(store, i);
    if (itemValue !== undefined) {
      values.push(itemValue);
    }
  }
  return values;
}

/**
 * Replaces the selection with `values`, which are never disabled. With multiple selection, the
 * selected disabled items stay selected, since users can't deselect them.
 */
function replaceWith(currentValue, store, values) {
  if (store.state.multiple === false || currentValue.length === 0) {
    return values;
  }
  // Looking each selected value up would scan the items every time, so they're walked once.
  const disabledValues = new Set();
  const count = store.getCount();
  for (let i = 0; i < count; i += 1) {
    if (store.isItemDisabled(i)) {
      disabledValues.add(store.getValueAt(i));
    }
  }
  const selectedDisabled = currentValue.filter(value => disabledValues.has(value));
  return selectedDisabled.length === 0 ? values : [...values, ...selectedDisabled];
}

/** Makes an item the selection. Nothing changes when it can't be selected. */
function select(currentValue, store, index) {
  const itemValue = enabledValueAt(store, index);
  return itemValue === undefined ? currentValue : replaceWith(currentValue, store, [itemValue]);
}
function toggle(currentValue, store, index) {
  const itemValue = enabledValueAt(store, index);
  if (itemValue === undefined) {
    return currentValue;
  }
  const nextValue = currentValue.filter(v => !Object.is(v, itemValue));
  return nextValue.length === currentValue.length ? [...currentValue, itemValue] : nextValue;
}

/** Shift+click and Shift+Arrow deselect every enabled item that leaves the range. */
function resizeRange(store, previousRange, range) {
  const {
    value
  } = store.state;
  if (!previousRange) {
    return addRange(value, range);
  }
  const leaving = new Set(previousRange);
  for (const item of range) {
    leaving.delete(item);
  }
  if (leaving.size === 0) {
    return addRange(value, range);
  }

  // Keep filtered-out and disabled selections. Looking up each value separately would
  // scan the rendered items once per value.
  const removed = new Set();
  const count = store.getCount();
  for (let i = 0; i < count && removed.size < leaving.size; i += 1) {
    const item = enabledValueAt(store, i);
    if (leaving.has(item)) {
      removed.add(item);
    }
  }
  const retained = removed.size === 0 ? value : value.filter(item => !removed.has(item));
  return addRange(retained, range);
}
function addRange(currentValue, range) {
  const selected = getSelectedValueSet(currentValue);
  const added = range.filter(value => !selected.has(value));
  return added.length === 0 ? currentValue : currentValue.concat(added);
}