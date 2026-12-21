"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getHiddenInputType = getHiddenInputType;
/**
 * The visually hidden input of a control without a native input (Select, Combobox) is only needed
 * for submission, constraint validation, autofill, Field validation or focus via `inputRef`.
 * Otherwise it can be `type="hidden"`, which password managers skip instead of treating each one
 * as a form field and rescanning the page whenever one is added or removed.
 */
function getHiddenInputType(inField, name, autoComplete, required, inputRef) {
  return inField || name || autoComplete || required || inputRef ? undefined : 'hidden';
}