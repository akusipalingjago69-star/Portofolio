"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.resolveThumbCollision = resolveThumbCollision;
var _clamp = require("@base-ui/utils/clamp");
var _getPushedThumbValues = require("./getPushedThumbValues");
/**
 * Positional arguments are deliberate: property names of an options object don't
 * minify, so passing them positionally keeps this internal helper smaller in the bundle.
 */
function resolveThumbCollision(behavior, values, currentValues, initialValues, pressedIndex, nextValue, min, max, step, minStepsBetweenValues) {
  const activeValues = currentValues ?? values;
  if (activeValues.length < 2) {
    return {
      value: nextValue,
      thumbIndex: 0,
      didSwap: false
    };
  }

  // `push` does its own copy/bounds/rounding pass in `getPushedThumbValues`, so it must not
  // pay for the neighbor-clamp setup below (this is the hottest path — `push` is the default).
  if (behavior === 'push') {
    return {
      value: (0, _getPushedThumbValues.getPushedThumbValues)(activeValues, pressedIndex, nextValue, min, max, step, minStepsBetweenValues),
      thumbIndex: pressedIndex,
      didSwap: false
    };
  }

  // Shared by `swap` and `none`.
  const minValueDifference = step * minStepsBetweenValues;
  const candidateValues = activeValues.slice();
  const previousNeighbor = candidateValues[pressedIndex - 1];
  const nextNeighbor = candidateValues[pressedIndex + 1];
  const lowerBound = previousNeighbor != null ? previousNeighbor + minValueDifference : min;
  const upperBound = nextNeighbor != null ? nextNeighbor - minValueDifference : max;
  const pressedValueAfterClamp = Number((0, _clamp.clamp)(nextValue, lowerBound, upperBound).toFixed(12));
  candidateValues[pressedIndex] = pressedValueAfterClamp;
  let targetIndex = pressedIndex;
  if (behavior === 'swap') {
    const pressedValue = activeValues[pressedIndex];
    const epsilon = 1e-7;
    if (nextValue > pressedValue && nextNeighbor != null && nextValue >= nextNeighbor - epsilon) {
      targetIndex += 1;
    } else if (nextValue < pressedValue && previousNeighbor != null && nextValue <= previousNeighbor + epsilon) {
      targetIndex -= 1;
    }
  }
  if (targetIndex === pressedIndex) {
    return {
      value: candidateValues,
      thumbIndex: pressedIndex,
      didSwap: false
    };
  }
  const initialValuesForPush = (initialValues ?? values).slice(0, candidateValues.length);
  initialValuesForPush[pressedIndex] = pressedValueAfterClamp;
  const nextValueForTarget = targetIndex > pressedIndex ? Math.max(nextValue, candidateValues[targetIndex]) : Math.min(nextValue, candidateValues[targetIndex]);
  const adjustedValues = (0, _getPushedThumbValues.getPushedThumbValues)(candidateValues, targetIndex, nextValueForTarget, min, max, step, minStepsBetweenValues, initialValuesForPush);

  // The previously pressed thumb stays in its original slot when focus moves to its neighbor.
  const previousValue = adjustedValues[pressedIndex - 1];
  const nextValueAfter = adjustedValues[pressedIndex + 1];
  const neighborLowerBound = Math.max(previousValue != null ? previousValue + minValueDifference : min, min + pressedIndex * minValueDifference);
  const neighborUpperBound = Math.min(nextValueAfter != null ? nextValueAfter - minValueDifference : max, max - (adjustedValues.length - 1 - pressedIndex) * minValueDifference);
  const restoredValue = (0, _clamp.clamp)(pressedValueAfterClamp, neighborLowerBound, neighborUpperBound);
  adjustedValues[pressedIndex] = Number(restoredValue.toFixed(12));
  return {
    value: adjustedValues,
    thumbIndex: targetIndex,
    didSwap: true
  };
}