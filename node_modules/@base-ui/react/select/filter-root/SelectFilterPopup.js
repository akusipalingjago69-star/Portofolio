"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterPopup = void 0;
var React = _interopRequireWildcard(require("react"));
var _useFilterDropdownPopup = require("../../filter-dropdown/popup/useFilterDropdownPopup");
var _FilterDropdownRootContext = require("../../filter-dropdown/root/FilterDropdownRootContext");
var _SelectPopup = require("../popup/SelectPopup");
var _SelectRootContext = require("../root/SelectRootContext");
var _LabelableContext = require("../../internals/labelable-provider/LabelableContext");
var _resolveAriaLabelledBy = require("../../utils/resolveAriaLabelledBy");
var _mergeProps = require("../../merge-props");
var _resolvePopupLabel = require("../../internals/resolvePopupLabel");
var _SelectFilterContext = require("./SelectFilterContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * A container for the filter input and the option list.
 * Renders a `<div>` element with a `dialog` role.
 */const SelectFilterPopup = exports.SelectFilterPopup = /*#__PURE__*/React.forwardRef(function SelectFilterPopup(props, forwardedRef) {
  const store = (0, _SelectRootContext.useSelectRootContext)();
  const {
    focusOwnerRef
  } = (0, _FilterDropdownRootContext.useFilterDropdownRootContext)();
  const {
    virtualPressRef
  } = (0, _SelectFilterContext.useSelectFilterNavigationContext)();
  const {
    labelId: fieldLabelId
  } = (0, _LabelableContext.useLabelableContext)();
  const id = store.useState('id');
  const labelId = store.useState('labelId');
  const triggerElement = store.useState('triggerElement');
  const openMethod = store.useState('openMethod');

  // A select's list is always vertical.
  const interactionProps = (0, _useFilterDropdownPopup.useFilterDropdownPopup)('vertical', 'Select');

  // The input holds real focus; the popup is never the focus target. A tap would raise the
  // on-screen keyboard, but a screen reader press (such as an iOS VoiceOver double-tap) still
  // reports a touch and needs the input focused.
  const initialFocus = React.useCallback(() => {
    const touchOpen = (openMethod === 'touch' || openMethod === 'pen') && !virtualPressRef.current;
    return touchOpen ? false : focusOwnerRef.current ?? false;
  }, [openMethod, virtualPressRef, focusOwnerRef]);
  const popupProps = (0, _mergeProps.mergeProps)(interactionProps, {
    id: id === undefined ? undefined : `${id}-popup`,
    'aria-labelledby': (0, _resolvePopupLabel.resolvePopupLabel)(props, null, (0, _resolveAriaLabelledBy.resolveAriaLabelledBy)(fieldLabelId, labelId) ?? triggerElement?.id ?? null),
    // `Select.List` carries the listbox semantics.
    'aria-multiselectable': undefined,
    'aria-readonly': undefined
  }, props);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectPopup.SelectPopupPlain, {
    ...popupProps,
    role: "dialog",
    initialFocus: initialFocus,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectFilterPopup.displayName = "SelectFilterPopup";