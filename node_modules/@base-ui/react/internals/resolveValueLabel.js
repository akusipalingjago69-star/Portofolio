"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.flattenLeafItems = flattenLeafItems;
exports.hasNullItemLabel = hasNullItemLabel;
exports.isGroupedItems = isGroupedItems;
exports.resolveMultipleLabels = resolveMultipleLabels;
exports.resolveSelectedLabel = resolveSelectedLabel;
exports.stringifyAsLabel = stringifyAsLabel;
exports.stringifyAsValue = stringifyAsValue;
var React = _interopRequireWildcard(require("react"));
var _serializeValue = require("./serializeValue");
var _jsxRuntime = require("react/jsx-runtime");
function isGroup(item) {
  return typeof item === 'object' && item != null && Array.isArray(item.items);
}
function isGroupedItems(items) {
  // A group must carry an actual `items` array: key presence alone would misclassify an item
  // with an unrelated or optional `items` field.
  return isGroup(items?.[0]);
}
function flattenLeafItems(items) {
  return isGroupedItems(items) ? items.flatMap(group => group.items) : items;
}
function someLabeledItem(items, predicate) {
  return isGroupedItems(items) ? items.some(group => group.items.some(predicate)) : items.some(predicate);
}

/**
 * Checks if the items array contains an item with a null value that has a non-null label.
 */
function hasNullItemLabel(items) {
  if (!Array.isArray(items)) {
    return items != null && 'null' in items;
  }
  return someLabeledItem(items, item => item != null && item.value == null && item.label != null);
}
function stringifyAsLabel(item, itemToStringLabel) {
  if (itemToStringLabel && item != null) {
    return itemToStringLabel(item) ?? '';
  }
  if (item && typeof item === 'object') {
    if ('label' in item && item.label != null) {
      return String(item.label);
    }
    if ('value' in item) {
      return String(item.value);
    }
  }
  return (0, _serializeValue.serializeValue)(item);
}
function stringifyAsValue(item, itemToStringValue) {
  if (itemToStringValue && item != null) {
    return itemToStringValue(item) ?? '';
  }
  if (item && typeof item === 'object' && 'value' in item && 'label' in item) {
    return (0, _serializeValue.serializeValue)(item.value);
  }
  return (0, _serializeValue.serializeValue)(item);
}
function resolveSelectedLabel(value, items, itemToStringLabel) {
  if (itemToStringLabel && value != null) {
    return itemToStringLabel(value);
  }

  // Custom object with explicit label takes precedence
  const isObjectValue = value != null && typeof value === 'object';
  if (isObjectValue && 'label' in value && value.label != null) {
    return value.label;
  }
  let label;
  if (Array.isArray(items)) {
    if (!isObjectValue || 'value' in value) {
      const itemValue = isObjectValue ? value.value : value;
      someLabeledItem(items, item => {
        if (item != null && item.value === itemValue) {
          label = item.label;
          return true;
        }
        return false;
      });
    }
  } else if (items && Object.hasOwn(items, value)) {
    label = items[value];
  }
  return label ?? stringifyAsLabel(value);
}
function resolveMultipleLabels(values, items, itemToStringLabel) {
  const labels = [];
  values.forEach((value, index) => {
    if (index > 0) {
      labels.push(', ');
    }
    labels.push(/*#__PURE__*/(0, _jsxRuntime.jsx)(React.Fragment, {
      children: resolveSelectedLabel(value, items, itemToStringLabel)
    }, index));
  });
  return labels;
}