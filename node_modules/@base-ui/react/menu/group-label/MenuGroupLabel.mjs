'use client';

import * as React from 'react';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { useRegisteredLabelId } from "../../utils/useRegisteredLabelId.mjs";
import { useMenuGroupRootContext } from "../group/MenuGroupContext.mjs";

/**
 * An accessible label that is automatically associated with its parent group.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Menu](https://base-ui.com/react/components/menu)
 */
export const MenuGroupLabel = /*#__PURE__*/React.forwardRef(function MenuGroupLabel(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    id: idProp,
    ...elementProps
  } = componentProps;
  const setLabelId = useMenuGroupRootContext();
  const id = useRegisteredLabelId(componentProps, setLabelId);
  return useRenderElement('div', componentProps, {
    ref: forwardedRef,
    props: {
      id,
      'aria-hidden': true,
      ...elementProps
    }
  });
});
if (process.env.NODE_ENV !== "production") MenuGroupLabel.displayName = "MenuGroupLabel";