"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.styleHideNativeReveal = exports.styleDisableScrollbar = exports.SCROLL_AREA_CONTENT_CLASS_NAME = void 0;
var _jsxRuntime = require("react/jsx-runtime");
const DISABLE_SCROLLBAR_CLASS_NAME = 'base-ui-disable-scrollbar';
const SCROLL_AREA_CONTENT_CLASS_NAME = exports.SCROLL_AREA_CONTENT_CLASS_NAME = 'base-ui-scroll-area-content';

// `::-webkit-scrollbar` is limited to browsers without `scrollbar-width` support. In WebKit,
// an element styled by that pseudo-element restyles its entire subtree whenever one of its
// inherited custom properties changes, such as the Scroll Area overflow variables.
const DISABLE_SCROLLBAR_CSS = `.${DISABLE_SCROLLBAR_CLASS_NAME}{scrollbar-width:none}@supports not (scrollbar-width:none){.${DISABLE_SCROLLBAR_CLASS_NAME}::-webkit-scrollbar{display:none}}`;

// `<ScrollArea.Viewport>` can't register its overflow variables as non-inheriting in WebKit,
// so each scroll update would restyle every element in the scroll area. Resetting them on
// `<ScrollArea.Content>` ends the inheritance there. `initial` leaves them unset inside the
// content, so `var()` fallbacks still apply, as they do for a nested Scroll Area before it
// hydrates. The query mirrors `platform.engine.webkit`, and the layer lets any unlayered
// declaration (such as `inherit`) override the reset.
const SCROLL_AREA_CONTENT_CSS = `@supports (-webkit-backdrop-filter:none){@layer{.${SCROLL_AREA_CONTENT_CLASS_NAME}{--scroll-area-overflow-x-start:initial;--scroll-area-overflow-x-end:initial;--scroll-area-overflow-y-start:initial;--scroll-area-overflow-y-end:initial}}}`;
const styleDisableScrollbar = exports.styleDisableScrollbar = {
  className: DISABLE_SCROLLBAR_CLASS_NAME,
  getElement(nonce) {
    return /*#__PURE__*/(0, _jsxRuntime.jsx)("style", {
      nonce: nonce,
      href: DISABLE_SCROLLBAR_CLASS_NAME,
      precedence: "base-ui:low",
      children: DISABLE_SCROLLBAR_CSS + SCROLL_AREA_CONTENT_CSS
    });
  }
};
if (process.env.NODE_ENV !== "production") styleDisableScrollbar.getElement.displayName = "styleDisableScrollbar.getElement";
const HIDE_NATIVE_REVEAL_CLASS_NAME = 'base-ui-hide-native-reveal';

/**
 * Hides the reveal button that Edge adds to password inputs, for inputs whose visibility a
 * component controls.
 */
const styleHideNativeReveal = exports.styleHideNativeReveal = {
  className: HIDE_NATIVE_REVEAL_CLASS_NAME,
  getElement(nonce) {
    return /*#__PURE__*/(0, _jsxRuntime.jsx)("style", {
      nonce: nonce,
      href: HIDE_NATIVE_REVEAL_CLASS_NAME,
      precedence: "base-ui:low",
      children: `.${HIDE_NATIVE_REVEAL_CLASS_NAME}::-ms-reveal{display:none}`
    });
  }
};
if (process.env.NODE_ENV !== "production") styleHideNativeReveal.getElement.displayName = "styleHideNativeReveal.getElement";