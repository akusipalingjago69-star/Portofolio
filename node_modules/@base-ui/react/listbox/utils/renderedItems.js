"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.RenderedItems = void 0;
var _error = require("@base-ui/utils/error");
/** What a rendered item tells the list about itself. */

/**
 * The rendered items of a list that has no data for them, by position. A position has no item
 * while its item is still registering.
 */
class RenderedItems {
  items = [];
  get size() {
    return this.items.length;
  }
  has(index) {
    return this.items[index] !== undefined;
  }
  valueAt(index) {
    return this.items[index]?.value;
  }
  indexOf(value) {
    return this.findIndex(itemValue => Object.is(itemValue, value));
  }

  /** The position of the first item whose value passes a test, or `-1`. */
  findIndex(test) {
    return this.items.findIndex((item, index) => item !== undefined && test(item.value, index));
  }
  getLabel(index) {
    return this.items[index]?.label;
  }
  isDisabled(index) {
    return this.items[index]?.disabled ?? false;
  }

  /** Records the item at a position again after its props changed. */
  set(index, item) {
    this.items[index] = {
      value: item.value,
      disabled: item.disabled,
      label: item.label
    };
  }

  /** Replaces every item when items are added, removed or reordered. */
  replaceAll(items) {
    this.items = [];
    for (const item of items) {
      this.set(item.index, item);
    }
  }

  /** Check the completed batch so items can swap values without a temporary duplicate. */
  reportDuplicates() {
    if (process.env.NODE_ENV !== 'production') {
      const seenValues = new Set();
      for (const item of this.items) {
        if (item === undefined) {
          continue;
        }
        if (seenValues.has(item.value)) {
          reportDuplicateValue(item.value);
          break;
        }
        seenValues.add(item.value);
      }
    }
  }
}
exports.RenderedItems = RenderedItems;
function reportDuplicateValue(value) {
  (0, _error.error)(`Two <Listbox.Item> parts have the value ${String(value)}, so selection and ` + 'keyboard navigation cannot tell them apart. Give each item a unique value.');
}