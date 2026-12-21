'use client';

import * as React from 'react';
import { useFilterDropdownPopup } from "../../filter-dropdown/popup/useFilterDropdownPopup.mjs";
import { useFilterDropdownRootContext } from "../../filter-dropdown/root/FilterDropdownRootContext.mjs";
import { SelectPopupPlain } from "../popup/SelectPopup.mjs";
import { useSelectRootContext } from "../root/SelectRootContext.mjs";
import { useLabelableContext } from "../../internals/labelable-provider/LabelableContext.mjs";
import { resolveAriaLabelledBy } from "../../utils/resolveAriaLabelledBy.mjs";
import { mergeProps } from "../../merge-props/index.mjs";
import { resolvePopupLabel } from "../../internals/resolvePopupLabel.mjs";
import { useSelectFilterNavigationContext } from "./SelectFilterContext.mjs";

/**
 * A container for the filter input and the option list.
 * Renders a `<div>` element with a `dialog` role.
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const SelectFilterPopup = /*#__PURE__*/React.forwardRef(function SelectFilterPopup(props, forwardedRef) {
  const store = useSelectRootContext();
  const {
    focusOwnerRef
  } = useFilterDropdownRootContext();
  const {
    virtualPressRef
  } = useSelectFilterNavigationContext();
  const {
    labelId: fieldLabelId
  } = useLabelableContext();
  const id = store.useState('id');
  const labelId = store.useState('labelId');
  const triggerElement = store.useState('triggerElement');
  const openMethod = store.useState('openMethod');

  // A select's list is always vertical.
  const interactionProps = useFilterDropdownPopup('vertical', 'Select');

  // The input holds real focus; the popup is never the focus target. A tap would raise the
  // on-screen keyboard, but a screen reader press (such as an iOS VoiceOver double-tap) still
  // reports a touch and needs the input focused.
  const initialFocus = React.useCallback(() => {
    const touchOpen = (openMethod === 'touch' || openMethod === 'pen') && !virtualPressRef.current;
    return touchOpen ? false : focusOwnerRef.current ?? false;
  }, [openMethod, virtualPressRef, focusOwnerRef]);
  const popupProps = mergeProps(interactionProps, {
    id: id === undefined ? undefined : `${id}-popup`,
    'aria-labelledby': resolvePopupLabel(props, null, resolveAriaLabelledBy(fieldLabelId, labelId) ?? triggerElement?.id ?? null),
    // `Select.List` carries the listbox semantics.
    'aria-multiselectable': undefined,
    'aria-readonly': undefined
  }, props);
  return /*#__PURE__*/_jsx(SelectPopupPlain, {
    ...popupProps,
    role: "dialog",
    initialFocus: initialFocus,
    ref: forwardedRef
  });
});
if (process.env.NODE_ENV !== "production") SelectFilterPopup.displayName = "SelectFilterPopup";