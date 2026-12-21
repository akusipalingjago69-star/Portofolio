'use client';

import * as React from 'react';
import { NullStore } from "../../utils/popups/NullStore.mjs";
import { BasePopupStore, createInitialPopupStoreState, createPopupStoreContext, popupStoreSelectors } from "../../utils/popups/store.mjs";
const selectors = {
  ...popupStoreSelectors,
  modal: state => state.modal,
  nested: state => state.nested,
  nestedOpenDialogCount: state => state.nestedOpenDialogCount,
  nestedOpenDrawerCount: state => state.nestedOpenDrawerCount,
  disablePointerDismissal: state => state.disablePointerDismissal,
  openMethod: state => state.openMethod,
  descriptionElementId: state => state.descriptionElementId,
  titleElementId: state => state.titleElementId,
  viewportElement: state => state.viewportElement,
  role: state => state.role,
  // Dialogs aren't anchored, so their popup acts as their positioner.
  positionerElement: state => state.popupElement
};

/**
 * The subset of `DialogStore` that detached handle-backed triggers rely on. Both the real
 * `DialogStore` and the inert fallback store satisfy it, so a trigger can read from whichever
 * store the handle currently exposes.
 */

export class DialogStore extends BasePopupStore {
  constructor(initialState, defaultPopupId) {
    super(createInitialState(initialState, defaultPopupId), createInitialContext(), selectors);
  }
}

/**
 * Creates the inert fallback store used by detached handle-backed triggers while no
 * `Dialog.Root` is attached. It preserves a dialog-specific trigger registry in context so
 * detached triggers can register before migrating to the live root store.
 */
export function createNullDialogStore() {
  return new NullStore(createInitialState(undefined), createInitialContext(), selectors);
}
function createInitialState(initialState, defaultPopupId) {
  return {
    ...createInitialPopupStoreState(defaultPopupId),
    modal: true,
    disablePointerDismissal: false,
    viewportElement: null,
    descriptionElementId: undefined,
    titleElementId: undefined,
    openMethod: null,
    nested: false,
    nestedOpenDialogCount: 0,
    nestedOpenDrawerCount: 0,
    role: 'dialog',
    ...initialState
  };
}
function createInitialContext() {
  return {
    ...createPopupStoreContext(),
    backdropRef: /*#__PURE__*/React.createRef(),
    internalBackdropRef: /*#__PURE__*/React.createRef(),
    outsidePressEnabledRef: {
      current: true
    }
  };
}