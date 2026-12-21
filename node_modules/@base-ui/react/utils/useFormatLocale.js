"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useFormatLocale = void 0;
var _reactVersion = require("@base-ui/utils/reactVersion");
var _useIsHydrating = require("./useIsHydrating");
function useFormatLocaleModern(locale) {
  const isHydrating = (0, _useIsHydrating.useIsHydrating)();
  return locale ?? (isHydrating ? 'en-US' : undefined);
}
function useFormatLocaleLegacy(locale) {
  return locale;
}

/**
 * The server can't know the visitor's locale, so format with a fixed one until hydration finishes.
 * The server markup then matches the hydration render, and the visitor's locale is applied after.
 * React 17 can't tell hydration from a client-only mount, so it keeps the runtime locale.
 */
const useFormatLocale = exports.useFormatLocale = (0, _reactVersion.isReactVersionAtLeast)(18) ? useFormatLocaleModern : useFormatLocaleLegacy;