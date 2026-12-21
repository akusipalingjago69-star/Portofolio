"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.formatRangeValue = formatRangeValue;
var _formatNumber = require("@base-ui/utils/formatNumber");
/**
 * Formats the value with `format` when provided, otherwise as a percentage of the range.
 * Returns an empty string while the value is unknown.
 */
function formatRangeValue(value, percentageValue, locale, format) {
  if (value == null || percentageValue == null) {
    return '';
  }
  return format ? (0, _formatNumber.formatNumber)(value, locale, format) : (0, _formatNumber.formatNumber)(percentageValue / 100, locale, {
    style: 'percent'
  });
}