'use client';

import * as React from 'react';
import { useRegisteredLabelId } from "../../utils/useRegisteredLabelId.mjs";
import { useComboboxGroupContext } from "../group/ComboboxGroupContext.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";

/**
 * An accessible label that is automatically associated with its parent group.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Combobox](https://base-ui.com/react/components/combobox)
 */
export const ComboboxGroupLabel = /*#__PURE__*/React.forwardRef(function ComboboxGroupLabel(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    id: idProp,
    ...elementProps
  } = componentProps;
  const setLabelId = useComboboxGroupContext();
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
if (process.env.NODE_ENV !== "production") ComboboxGroupLabel.displayName = "ComboboxGroupLabel";