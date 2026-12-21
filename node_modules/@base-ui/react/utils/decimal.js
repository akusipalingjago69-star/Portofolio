"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getDecimalPrecision = getDecimalPrecision;
exports.shiftDecimal = shiftDecimal;
function getDecimalPrecision(value) {
  if (Number.isInteger(value)) {
    return 0;
  }
  const [coefficient, exponent = '0'] = String(value).split('e');
  return Math.max(0, (coefficient.split('.')[1]?.length ?? 0) - Number(exponent));
}
function shiftDecimal(value, exponentDelta) {
  if (exponentDelta === 0) {
    return value;
  }
  const [coefficient, exponent = '0'] = String(value).split('e');
  return Number(`${coefficient}e${Number(exponent) + exponentDelta}`);
}