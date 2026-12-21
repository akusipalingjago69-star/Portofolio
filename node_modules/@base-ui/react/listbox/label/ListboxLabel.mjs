'use client';

import * as React from 'react';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { focusElementWithVisible, useLabel } from "../../internals/labelable-provider/useLabel.mjs";
import { getDefaultLabelId } from "../../utils/resolveAriaLabelledBy.mjs";
import { useStoreIdSetter } from "../../utils/useStoreIdSetter.mjs";
import { useListboxRootContext } from "../root/ListboxRootContext.mjs";

/**
 * An accessible label that is automatically associated with the listbox.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export const ListboxLabel = /*#__PURE__*/React.forwardRef(function ListboxLabel(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const elementPropsWithoutId = elementProps;
  delete elementPropsWithoutId.id;
  const store = useListboxRootContext();
  const rootId = store.useState('id');
  const defaultLabelId = getDefaultLabelId(rootId);
  const setLabelId = useStoreIdSetter(store, 'labelId');

  // Focus the list element directly, so a custom or changed `id` on the list can't break it.
  function focusList() {
    const listElement = store.state.listElement;
    if (listElement && !store.state.disabled) {
      focusElementWithVisible(listElement);
    }
  }
  const labelProps = useLabel({
    id: defaultLabelId,
    render,
    setLabelId,
    focusControl: focusList,
    labelsFieldControl: false
  });
  return useRenderElement('div', componentProps, {
    ref: forwardedRef,
    props: [labelProps, elementProps]
  });
});
if (process.env.NODE_ENV !== "production") ListboxLabel.displayName = "ListboxLabel";