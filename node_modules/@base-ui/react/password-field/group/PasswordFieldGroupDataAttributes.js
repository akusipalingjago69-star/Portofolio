"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.valid = exports.touched = exports.revealed = exports.invalid = exports.focused = exports.filled = exports.disabled = exports.dirty = void 0;
/**
 * Present when the password is revealed as plain text.
 */
const revealed = exports.revealed = 'data-revealed';
/**
 * Present when the field is disabled.
 */
const disabled = exports.disabled = 'data-disabled';
/**
 * Present when the field is in a valid state (when wrapped in Field.Root).
 */
const valid = exports.valid = 'data-valid';
/**
 * Present when the field is in an invalid state (when wrapped in Field.Root).
 */
const invalid = exports.invalid = 'data-invalid';
/**
 * Present when the field has been touched (when wrapped in Field.Root).
 */
const touched = exports.touched = 'data-touched';
/**
 * Present when the field's value has changed (when wrapped in Field.Root).
 */
const dirty = exports.dirty = 'data-dirty';
/**
 * Present when the field is filled (when wrapped in Field.Root).
 */
const filled = exports.filled = 'data-filled';
/**
 * Present when the field is focused (when wrapped in Field.Root).
 */
const focused = exports.focused = 'data-focused';