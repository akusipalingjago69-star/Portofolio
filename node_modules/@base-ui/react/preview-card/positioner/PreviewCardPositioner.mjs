'use client';

import * as React from 'react';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { usePreviewCardRootContext } from "../root/PreviewCardContext.mjs";
import { PreviewCardPositionerContext } from "./PreviewCardPositionerContext.mjs";
import { PopupTreeNode, useRegisterPopupNode } from "../../utils/popups/tree/PopupTree.mjs";
import { usePreviewCardPortalContext } from "../portal/PreviewCardPortalContext.mjs";
import { usePopupPositioner } from "../../utils/popups/popupPositioner.mjs";
import { createInlineMiddleware } from "../../utils/popups/inlineRect.mjs";

/**
 * Positions the popup against the trigger.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Preview Card](https://base-ui.com/react/components/preview-card)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const PreviewCardPositioner = /*#__PURE__*/React.forwardRef(function PreviewCardPositioner(componentProps, forwardedRef) {
  const store = usePreviewCardRootContext();
  const keepMounted = usePreviewCardPortalContext();
  const nodeId = store.useState('popupNodeId');
  useRegisterPopupNode(nodeId);
  const inlineRectCoordsRef = store.context.inlineRectCoordsRef;
  const {
    element,
    positioning,
    open,
    mounted
  } = usePopupPositioner(store, componentProps, {
    forwardedRef,
    keepMounted,
    positioning: {
      inline: createInlineMiddleware(inlineRectCoordsRef)
    }
  });
  const updatePosition = positioning.update;
  useIsoLayoutEffect(() => {
    if (open && mounted) {
      updatePosition();
    }
  }, [open, mounted, updatePosition]);
  return /*#__PURE__*/_jsx(PreviewCardPositionerContext.Provider, {
    value: positioning,
    children: /*#__PURE__*/_jsx(PopupTreeNode, {
      id: nodeId,
      children: element
    })
  });
});
if (process.env.NODE_ENV !== "production") PreviewCardPositioner.displayName = "PreviewCardPositioner";