"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getFiniteAnimations = getFiniteAnimations;
exports.isFiniteAnimation = isFiniteAnimation;
function isFiniteAnimation(animation) {
  const timing = animation.effect?.getTiming();
  return timing?.duration !== Infinity && timing?.iterations !== Infinity;
}

/**
 * Excludes infinite animations, whose finished promises never resolve while they run.
 */
function getFiniteAnimations(element, options) {
  return element.getAnimations(options).filter(isFiniteAnimation);
}