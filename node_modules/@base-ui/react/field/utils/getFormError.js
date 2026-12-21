"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getFormError = getFormError;
/**
 * Returns the `<Form>` error for the field, or `null` when it has none or the error is empty.
 */
function getFormError(errors, name) {
  const formError = name && Object.hasOwn(errors, name) ? errors[name] : null;
  return (Array.isArray(formError) ? formError.length : formError) ? formError : null;
}