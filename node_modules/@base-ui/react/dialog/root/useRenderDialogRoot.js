"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useRenderDialogRoot = useRenderDialogRoot;
var React = _interopRequireWildcard(require("react"));
var _useDialogRoot = require("./useDialogRoot");
var _DialogRootContext = require("./DialogRootContext");
var _DialogStore = require("../store/DialogStore");
var _popupRoot = require("../../utils/popups/popupRoot");
var _jsxRuntime = require("react/jsx-runtime");
function useRenderDialogRoot(mode, props) {
  const {
    children,
    disablePointerDismissal: disablePointerDismissalProp = false,
    modal: modalProp = true,
    handle
  } = props;
  const isDrawer = mode === 'drawer';
  const isAlertDialog = mode === 'alert-dialog';
  const modal = isAlertDialog ? true : modalProp;
  const disablePointerDismissal = isAlertDialog || disablePointerDismissalProp;
  const role = isAlertDialog ? 'alertdialog' : 'dialog';
  const parentStore = (0, _DialogRootContext.useDialogRootContext)(true);
  const nested = parentStore != null;
  const rootState = {
    modal,
    disablePointerDismissal,
    nested,
    role
  };
  const {
    store,
    open,
    mounted,
    payload
  } = (0, _popupRoot.usePopupRoot)(props, (initialState, defaultPopupId) => new _DialogStore.DialogStore({
    ...initialState,
    ...rootState
  }, defaultPopupId));
  store.useSyncedValues(rootState);
  (0, _popupRoot.usePopupRootSync)(store, open);

  // Detached triggers share this one Root, so mounting its interactions eagerly is cheap. The
  // trigger props they publish then stay stable, so opening and closing doesn't re-render inactive
  // triggers.
  const shouldRenderInteractions = open || mounted || handle != null;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_DialogRootContext.DialogRootContext.Provider, {
    value: store,
    children: (0, _popupRoot.renderPopupRootChildren)({
      store,
      handle,
      interactions: shouldRenderInteractions && /*#__PURE__*/(0, _jsxRuntime.jsx)(_useDialogRoot.DialogInteractions, {
        store: store,
        parentContext: parentStore?.context,
        isDrawer: isDrawer
      }),
      children,
      payload
    })
  });
}