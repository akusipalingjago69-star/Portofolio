"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PreviewCardPositioner = void 0;
var React = _interopRequireWildcard(require("react"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _PreviewCardContext = require("../root/PreviewCardContext");
var _PreviewCardPositionerContext = require("./PreviewCardPositionerContext");
var _PopupTree = require("../../utils/popups/tree/PopupTree");
var _PreviewCardPortalContext = require("../portal/PreviewCardPortalContext");
var _popupPositioner = require("../../utils/popups/popupPositioner");
var _inlineRect = require("../../utils/popups/inlineRect");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Positions the popup against the trigger.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Preview Card](https://base-ui.com/react/components/preview-card)
 */const PreviewCardPositioner = exports.PreviewCardPositioner = /*#__PURE__*/React.forwardRef(function PreviewCardPositioner(componentProps, forwardedRef) {
  const store = (0, _PreviewCardContext.usePreviewCardRootContext)();
  const keepMounted = (0, _PreviewCardPortalContext.usePreviewCardPortalContext)();
  const nodeId = store.useState('popupNodeId');
  (0, _PopupTree.useRegisterPopupNode)(nodeId);
  const inlineRectCoordsRef = store.context.inlineRectCoordsRef;
  const {
    element,
    positioning,
    open,
    mounted
  } = (0, _popupPositioner.usePopupPositioner)(store, componentProps, {
    forwardedRef,
    keepMounted,
    positioning: {
      inline: (0, _inlineRect.createInlineMiddleware)(inlineRectCoordsRef)
    }
  });
  const updatePosition = positioning.update;
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (open && mounted) {
      updatePosition();
    }
  }, [open, mounted, updatePosition]);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_PreviewCardPositionerContext.PreviewCardPositionerContext.Provider, {
    value: positioning,
    children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_PopupTree.PopupTreeNode, {
      id: nodeId,
      children: element
    })
  });
});
if (process.env.NODE_ENV !== "production") PreviewCardPositioner.displayName = "PreviewCardPositioner";