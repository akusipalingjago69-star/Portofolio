'use client';

import * as React from 'react';
import { useRegisteredLabelId } from "../../utils/useRegisteredLabelId.mjs";
import { useSelectGroupContext } from "../group/SelectGroupContext.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";

/**
 * An accessible label that is automatically associated with its parent group.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export const SelectGroupLabel = /*#__PURE__*/React.forwardRef(function SelectGroupLabel(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    id: idProp,
    ...elementProps
  } = componentProps;
  const {
    setLabelId
  } = useSelectGroupContext();
  const id = useRegisteredLabelId(componentProps, setLabelId);
  return useRenderElement('div', componentProps, {
    ref: forwardedRef,
    props: [{
      id,
      'aria-hidden': true
    }, elementProps]
  });
});
if (process.env.NODE_ENV !== "production") SelectGroupLabel.displayName = "SelectGroupLabel";