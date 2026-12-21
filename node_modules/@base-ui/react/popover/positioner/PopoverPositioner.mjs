'use client';

import * as React from 'react';
import { inertValue } from '@base-ui/utils/inertValue';
import { PopupTreeNode, useRegisterPopupNode } from "../../utils/popups/tree/PopupTree.mjs";
import { usePopoverRootContext } from "../root/PopoverRootContext.mjs";
import { PopoverPositionerContext } from "./PopoverPositionerContext.mjs";
import { usePopoverPortalContext } from "../portal/PopoverPortalContext.mjs";
import { InternalBackdrop } from "../../utils/popups/InternalBackdrop.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { useTriggerSwitchTransition } from "../../internals/useTriggerSwitchTransition.mjs";
import { usePopupPositioner } from "../../utils/popups/popupPositioner.mjs";
import { useAnchoredPopupScrollLock } from "../../utils/popups/useAnchoredPopupScrollLock.mjs";

/**
 * Positions the popover against the trigger.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Popover](https://base-ui.com/react/components/popover)
 */
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const PopoverPositioner = /*#__PURE__*/React.forwardRef(function PopoverPositioner(componentProps, forwardedRef) {
  const store = usePopoverRootContext();
  const keepMounted = usePopoverPortalContext();
  const nodeId = store.useState('popupNodeId');
  useRegisterPopupNode(nodeId);
  const {
    element,
    positioning,
    open,
    mounted
  } = usePopupPositioner(store, componentProps, {
    forwardedRef,
    keepMounted
  });
  const openReason = store.useState('openChangeReason');
  const triggerElement = store.useState('activeTriggerElement');
  const modal = store.useState('modal');
  const openMethod = store.useState('openMethod');
  const positionerElement = store.useState('positionerElement');
  const domReference = store.useState('anchorElement');
  useTriggerSwitchTransition({
    store,
    domReference,
    positionerElement,
    open
  });
  const trueModalNonHover = modal === true && openReason !== REASONS.triggerHover;
  useAnchoredPopupScrollLock(open && trueModalNonHover, openMethod === 'touch', positionerElement, triggerElement);
  return /*#__PURE__*/_jsxs(PopoverPositionerContext.Provider, {
    value: positioning,
    children: [mounted && trueModalNonHover && /*#__PURE__*/_jsx(InternalBackdrop, {
      inert: inertValue(!open),
      cutout: triggerElement
    }), /*#__PURE__*/_jsx(PopupTreeNode, {
      id: nodeId,
      children: element
    })]
  });
});
if (process.env.NODE_ENV !== "production") PopoverPositioner.displayName = "PopoverPositioner";