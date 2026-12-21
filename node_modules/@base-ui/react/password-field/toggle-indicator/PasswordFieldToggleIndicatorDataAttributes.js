"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.startingStyle = exports.revealed = exports.endingStyle = exports.disabled = void 0;
/**
 * Present when the password is revealed as plain text.
 */
const revealed = exports.revealed = 'data-revealed';
/**
 * Present when the toggle is disabled.
 */
const disabled = exports.disabled = 'data-disabled';
/**
 * Present when the indicator is animating in.
 */
const startingStyle = exports.startingStyle = 'data-starting-style';
/**
 * Present when the indicator is animating out.
 */
const endingStyle = exports.endingStyle = 'data-ending-style';