"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.resolvePromiseOptions = resolvePromiseOptions;
function resolvePromiseOptions(options, result) {
  const resolvedOptions = typeof options === 'function' ? options(result) : options;
  return typeof resolvedOptions === 'string' ? {
    description: resolvedOptions
  } : resolvedOptions;
}