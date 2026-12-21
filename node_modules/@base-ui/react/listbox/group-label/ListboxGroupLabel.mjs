'use client';

import * as React from 'react';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { useRegisteredLabelId } from "../../utils/useRegisteredLabelId.mjs";
import { useListboxGroupContext } from "../group/ListboxGroupContext.mjs";

/**
 * An accessible label that is automatically associated with its parent group.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export const ListboxGroupLabel = /*#__PURE__*/React.forwardRef(function ListboxGroupLabel(componentProps, forwardedRef) {
  const {
    className,
    render,
    style,
    id: idProp,
    ...elementProps
  } = componentProps;
  const {
    setLabelId
  } = useListboxGroupContext();
  const id = useRegisteredLabelId(componentProps, setLabelId);
  const element = useRenderElement('div', componentProps, {
    ref: forwardedRef,
    props: [{
      id,
      'aria-hidden': true
    }, elementProps]
  });
  return element;
});
if (process.env.NODE_ENV !== "production") ListboxGroupLabel.displayName = "ListboxGroupLabel";