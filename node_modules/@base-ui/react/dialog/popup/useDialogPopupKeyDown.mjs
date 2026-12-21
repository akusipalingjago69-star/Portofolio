'use client';

import * as React from 'react';
import { closest } from '@base-ui/utils/shadowDom';
import { COMPOSITE_KEYS } from "../../internals/composite/composite.mjs";
import { COMPOSITE_ROOT_ATTRIBUTE } from "../../internals/composite/constants.mjs";
import { MenuPositionerContext } from "../../menu/positioner/MenuPositionerContext.mjs";
export function useDialogPopupKeyDown() {
  const insideMenu = React.useContext(MenuPositionerContext) != null;
  return function onKeyDown(event) {
    // Menus handle keys from portaled children. Composite roots only handle keys from their DOM.
    if (COMPOSITE_KEYS.has(event.key) && (insideMenu || closest(event.currentTarget, `[${COMPOSITE_ROOT_ATTRIBUTE}]`))) {
      event.stopPropagation();
    }
  };
}