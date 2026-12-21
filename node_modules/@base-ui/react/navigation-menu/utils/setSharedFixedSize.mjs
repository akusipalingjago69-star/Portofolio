import * as NavigationMenuPopupCssVars from "../popup/NavigationMenuPopupCssVars.mjs";
import * as NavigationMenuPositionerCssVars from "../positioner/NavigationMenuPositionerCssVars.mjs";
export function setPopupSize(popup, width, height) {
  popup.style.setProperty(NavigationMenuPopupCssVars.popupWidth, `${width}px`);
  popup.style.setProperty(NavigationMenuPopupCssVars.popupHeight, `${height}px`);
}
export function setPositionerSize(positioner, width, height) {
  positioner.style.setProperty(NavigationMenuPositionerCssVars.positionerWidth, `${width}px`);
  positioner.style.setProperty(NavigationMenuPositionerCssVars.positionerHeight, `${height}px`);
}
export function setSharedFixedSize(popup, positioner, width, height) {
  setPopupSize(popup, width, height);
  setPositionerSize(positioner, width, height);
}