'use client';

import * as React from 'react';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { inertValue } from '@base-ui/utils/inertValue';
import { useComboboxRootContext } from "../root/ComboboxRootContext.mjs";
import { ComboboxPositionerContext } from "./ComboboxPositionerContext.mjs";
import { useListEmpty } from "../utils/parts.mjs";
import { useComboboxPortalContext } from "../portal/ComboboxPortalContext.mjs";
import { DROPDOWN_COLLISION_AVOIDANCE } from "../../internals/constants.mjs";
import { InternalBackdrop } from "../../utils/popups/InternalBackdrop.mjs";
import { usePopupPositioner } from "../../utils/popups/popupPositioner.mjs";
import { useAnchoredPopupScrollLock } from "../../utils/popups/useAnchoredPopupScrollLock.mjs";

/**
 * Positions the popup against the trigger.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Combobox](https://base-ui.com/react/components/combobox)
 */
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const ComboboxPositioner = /*#__PURE__*/React.forwardRef(function ComboboxPositioner(componentProps, forwardedRef) {
  const store = useComboboxRootContext();
  const keepMounted = useComboboxPortalContext();
  const modal = store.useState('modal');
  const openMethod = store.useState('openMethod');
  const positionerElement = store.useState('positionerElement');
  const triggerElement = store.useState('triggerElement');
  const inputElement = store.useState('inputElement');
  const inputGroupElement = store.useState('inputGroupElement');
  const inputInsidePopup = store.useState('inputInsidePopup');
  const empty = useListEmpty();
  const {
    element,
    positioning,
    open,
    mounted
  } = usePopupPositioner(store, componentProps, {
    forwardedRef,
    keepMounted,
    positioning: {
      anchor: componentProps.anchor ?? (inputInsidePopup ? triggerElement : inputGroupElement ?? inputElement),
      collisionAvoidance: componentProps.collisionAvoidance ?? DROPDOWN_COLLISION_AVOIDANCE,
      lazyFlip: true
    },
    state: {
      empty
    }
  });
  useAnchoredPopupScrollLock(open && modal, openMethod === 'touch', positionerElement, triggerElement);
  useIsoLayoutEffect(() => {
    store.set('popupSide', positioning.side);
  }, [store, positioning.side]);
  return /*#__PURE__*/_jsxs(ComboboxPositionerContext.Provider, {
    value: positioning,
    children: [mounted && modal && /*#__PURE__*/_jsx(InternalBackdrop, {
      inert: inertValue(!open),
      cutout: inputGroupElement ?? inputElement ?? triggerElement
    }), element]
  });
});
if (process.env.NODE_ENV !== "production") ComboboxPositioner.displayName = "ComboboxPositioner";