"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.roundValueToStep = roundValueToStep;
var _decimal = require("../../utils/decimal");
function roundValueToStep(value, step, min) {
  const nearest = Math.round((value - min) / step) * step + min;
  return Number(nearest.toFixed(Math.max((0, _decimal.getDecimalPrecision)(step), (0, _decimal.getDecimalPrecision)(min))));
}