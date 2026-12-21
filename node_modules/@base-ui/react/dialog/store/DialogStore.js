"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.DialogStore = void 0;
exports.createNullDialogStore = createNullDialogStore;
var React = _interopRequireWildcard(require("react"));
var _NullStore = require("../../utils/popups/NullStore");
var _store = require("../../utils/popups/store");
const selectors = {
  ..._store.popupStoreSelectors,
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

class DialogStore extends _store.BasePopupStore {
  constructor(initialState, defaultPopupId) {
    super(createInitialState(initialState, defaultPopupId), createInitialContext(), selectors);
  }
}

/**
 * Creates the inert fallback store used by detached handle-backed triggers while no
 * `Dialog.Root` is attached. It preserves a dialog-specific trigger registry in context so
 * detached triggers can register before migrating to the live root store.
 */
exports.DialogStore = DialogStore;
function createNullDialogStore() {
  return new _NullStore.NullStore(createInitialState(undefined), createInitialContext(), selectors);
}
function createInitialState(initialState, defaultPopupId) {
  return {
    ...(0, _store.createInitialPopupStoreState)(defaultPopupId),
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
    ...(0, _store.createPopupStoreContext)(),
    backdropRef: /*#__PURE__*/React.createRef(),
    internalBackdropRef: /*#__PURE__*/React.createRef(),
    outsidePressEnabledRef: {
      current: true
    }
  };
}