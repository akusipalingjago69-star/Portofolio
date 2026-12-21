"use strict";

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.setPopupSize = setPopupSize;
exports.setPositionerSize = setPositionerSize;
exports.setSharedFixedSize = setSharedFixedSize;
var NavigationMenuPopupCssVars = _interopRequireWildcard(require("../popup/NavigationMenuPopupCssVars"));
var NavigationMenuPositionerCssVars = _interopRequireWildcard(require("../positioner/NavigationMenuPositionerCssVars"));
function setPopupSize(popup, width, height) {
  popup.style.setProperty(NavigationMenuPopupCssVars.popupWidth, `${width}px`);
  popup.style.setProperty(NavigationMenuPopupCssVars.popupHeight, `${height}px`);
}
function setPositionerSize(positioner, width, height) {
  positioner.style.setProperty(NavigationMenuPositionerCssVars.positionerWidth, `${width}px`);
  positioner.style.setProperty(NavigationMenuPositionerCssVars.positionerHeight, `${height}px`);
}
function setSharedFixedSize(popup, positioner, width, height) {
  setPopupSize(popup, width, height);
  setPositionerSize(positioner, width, height);
}