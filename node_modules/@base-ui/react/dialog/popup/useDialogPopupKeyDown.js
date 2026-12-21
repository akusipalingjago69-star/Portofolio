"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useDialogPopupKeyDown = useDialogPopupKeyDown;
var React = _interopRequireWildcard(require("react"));
var _shadowDom = require("@base-ui/utils/shadowDom");
var _composite = require("../../internals/composite/composite");
var _constants = require("../../internals/composite/constants");
var _MenuPositionerContext = require("../../menu/positioner/MenuPositionerContext");
function useDialogPopupKeyDown() {
  const insideMenu = React.useContext(_MenuPositionerContext.MenuPositionerContext) != null;
  return function onKeyDown(event) {
    // Menus handle keys from portaled children. Composite roots only handle keys from their DOM.
    if (_composite.COMPOSITE_KEYS.has(event.key) && (insideMenu || (0, _shadowDom.closest)(event.currentTarget, `[${_constants.COMPOSITE_ROOT_ATTRIBUTE}]`))) {
      event.stopPropagation();
    }
  };
}