"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PreviewCardRoot = void 0;
var _fastHooks = require("@base-ui/utils/fastHooks");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useDismiss = require("../../utils/popups/interactions/useDismiss");
var _PopupTree = require("../../utils/popups/tree/PopupTree");
var _PreviewCardContext = require("./PreviewCardContext");
var _PreviewCardStore = require("../store/PreviewCardStore");
var _popupRoot = require("../../utils/popups/popupRoot");
var _popupStoreUtils = require("../../utils/popups/popupStoreUtils");
var _jsxRuntime = require("react/jsx-runtime");
function PreviewCardRootComponent(props) {
  const {
    handle,
    children
  } = props;
  const {
    store,
    open,
    mounted,
    payload
  } = (0, _popupRoot.usePopupRoot)(props, (initialState, defaultPopupId) => new _PreviewCardStore.PreviewCardStore(initialState, defaultPopupId), {
    closeOnActiveTriggerUnmount: true,
    ownsTreeNode: true
  });
  const activeTriggerId = store.useState('activeTriggerId');
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (open && activeTriggerId == null) {
      store.set('payload', undefined);
    }
  }, [store, activeTriggerId, open]);

  // Detached triggers share this one Root, so mounting its interactions eagerly is cheap. The
  // trigger props they publish then stay stable, so opening and closing doesn't re-render inactive
  // triggers.
  const shouldRenderInteractions = open || mounted || handle != null;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_PreviewCardContext.PreviewCardRootContext.Provider, {
    value: store,
    children: (0, _popupRoot.renderPopupRootChildren)({
      store,
      handle,
      interactions: shouldRenderInteractions && /*#__PURE__*/(0, _jsxRuntime.jsx)(PreviewCardInteractions, {
        store: store
      }),
      children,
      payload
    })
  });
}
function PreviewCardInteractions({
  store
}) {
  const dismiss = (0, _useDismiss.useDismiss)(store);

  // `useDismiss` is not given an `enabled` option, so all three prop bags are always defined.
  // `dismiss.trigger` is the same object as `dismiss.reference`.
  (0, _popupStoreUtils.usePopupInteractionProps)(store, {
    activeTriggerProps: dismiss.reference,
    inactiveTriggerProps: dismiss.trigger,
    popupProps: dismiss.floating
  });
  return null;
}

/**
 * Groups all parts of the preview card.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Preview Card](https://base-ui.com/react/components/preview-card)
 */
const PreviewCardRoot = exports.PreviewCardRoot = (0, _fastHooks.fastComponent)(function PreviewCardRoot(props) {
  if ((0, _PreviewCardContext.usePreviewCardRootContext)(true)) {
    return /*#__PURE__*/(0, _jsxRuntime.jsx)(PreviewCardRootComponent, {
      ...props
    });
  }
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_PopupTree.PopupTree, {
    children: /*#__PURE__*/(0, _jsxRuntime.jsx)(PreviewCardRootComponent, {
      ...props
    })
  });
});
if (process.env.NODE_ENV !== "production") PreviewCardRoot.displayName = "PreviewCardRoot";