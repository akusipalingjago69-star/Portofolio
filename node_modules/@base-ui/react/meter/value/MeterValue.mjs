'use client';

import * as React from 'react';
import { useMeterRootContext } from "../root/MeterRootContext.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { formatRangeValue } from "../../utils/formatRangeValue.mjs";
import { useFormatLocale } from "../../utils/useFormatLocale.mjs";

/**
 * A text element displaying the current value.
 * Renders a `<span>` element.
 *
 * Documentation: [Base UI Meter](https://base-ui.com/react/components/meter)
 */
export const MeterValue = /*#__PURE__*/React.forwardRef(function MeterValue(componentProps, forwardedRef) {
  const {
    className,
    render,
    children,
    style,
    ...elementProps
  } = componentProps;
  const {
    clampedValue,
    format,
    locale,
    percentageValue,
    value
  } = useMeterRootContext();
  // Resolved here rather than in Root, since this part can hydrate later, e.g. inside Suspense.
  const formatLocale = useFormatLocale(locale);
  const formattedValue = formatRangeValue(clampedValue, percentageValue, formatLocale, format);
  return useRenderElement('span', componentProps, {
    ref: forwardedRef,
    props: [{
      'aria-hidden': true,
      children: typeof children === 'function' ? children(formattedValue, value) : formattedValue
    }, elementProps]
  });
});
if (process.env.NODE_ENV !== "production") MeterValue.displayName = "MeterValue";