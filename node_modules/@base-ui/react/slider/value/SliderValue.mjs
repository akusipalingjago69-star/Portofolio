'use client';

import * as React from 'react';
import { formatNumber } from '@base-ui/utils/formatNumber';
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { useFormatLocale } from "../../utils/useFormatLocale.mjs";
import { useSliderRootContext } from "../root/SliderRootContext.mjs";
import { sliderStateAttributesMapping } from "../root/stateAttributesMapping.mjs";
/**
 * Displays the current value of the slider as text.
 * Renders an `<output>` element.
 *
 * Documentation: [Base UI Slider](https://base-ui.com/react/components/slider)
 */
export const SliderValue = /*#__PURE__*/React.forwardRef(function SliderValue(componentProps, forwardedRef) {
  const {
    'aria-live': ariaLive = 'off',
    render,
    className,
    children,
    style,
    ...elementProps
  } = componentProps;
  const {
    thumbMap,
    state,
    format,
    locale
  } = useSliderRootContext();
  const {
    values
  } = state;
  // Resolved here rather than in Root, since this part can hydrate later, e.g. inside Suspense.
  const formatLocale = useFormatLocale(locale);
  const outputFor = Array.from(thumbMap.values(), ({
    inputId
  }) => inputId).join(' ').trim() || undefined;
  const formattedValues = React.useMemo(() => values.map(v => formatNumber(v, formatLocale, format)), [format, formatLocale, values]);
  const defaultDisplayValue = formattedValues.join(' – ');
  return useRenderElement('output', componentProps, {
    state,
    ref: forwardedRef,
    props: [{
      // off by default because it will keep announcing when the slider is being dragged
      // and also when the value is changing (but not yet committed)
      'aria-live': ariaLive,
      children: typeof children === 'function' ? children(formattedValues, values) : defaultDisplayValue,
      htmlFor: outputFor
    }, elementProps],
    stateAttributesMapping: sliderStateAttributesMapping
  });
});
if (process.env.NODE_ENV !== "production") SliderValue.displayName = "SliderValue";