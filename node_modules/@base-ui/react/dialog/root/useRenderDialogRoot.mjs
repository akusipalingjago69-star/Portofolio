'use client';

import * as React from 'react';
import { DialogInteractions } from "./useDialogRoot.mjs";
import { DialogRootContext, useDialogRootContext } from "./DialogRootContext.mjs";
import { DialogStore } from "../store/DialogStore.mjs";
import { renderPopupRootChildren, usePopupRoot, usePopupRootSync } from "../../utils/popups/popupRoot.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
export function useRenderDialogRoot(mode, props) {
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
  const parentStore = useDialogRootContext(true);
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
  } = usePopupRoot(props, (initialState, defaultPopupId) => new DialogStore({
    ...initialState,
    ...rootState
  }, defaultPopupId));
  store.useSyncedValues(rootState);
  usePopupRootSync(store, open);

  // Detached triggers share this one Root, so mounting its interactions eagerly is cheap. The
  // trigger props they publish then stay stable, so opening and closing doesn't re-render inactive
  // triggers.
  const shouldRenderInteractions = open || mounted || handle != null;
  return /*#__PURE__*/_jsx(DialogRootContext.Provider, {
    value: store,
    children: renderPopupRootChildren({
      store,
      handle,
      interactions: shouldRenderInteractions && /*#__PURE__*/_jsx(DialogInteractions, {
        store: store,
        parentContext: parentStore?.context,
        isDrawer: isDrawer
      }),
      children,
      payload
    })
  });
}