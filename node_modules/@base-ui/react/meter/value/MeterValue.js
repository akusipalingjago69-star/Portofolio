"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.MeterValue = void 0;
var React = _interopRequireWildcard(require("react"));
var _MeterRootContext = require("../root/MeterRootContext");
var _useRenderElement = require("../../internals/useRenderElement");
var _formatRangeValue = require("../../utils/formatRangeValue");
var _useFormatLocale = require("../../utils/useFormatLocale");
/**
 * A text element displaying the current value.
 * Renders a `<span>` element.
 *
 * Documentation: [Base UI Meter](https://base-ui.com/react/components/meter)
 */
const MeterValue = exports.MeterValue = /*#__PURE__*/React.forwardRef(function MeterValue(componentProps, forwardedRef) {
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
  } = (0, _MeterRootContext.useMeterRootContext)();
  // Resolved here rather than in Root, since this part can hydrate later, e.g. inside Suspense.
  const formatLocale = (0, _useFormatLocale.useFormatLocale)(locale);
  const formattedValue = (0, _formatRangeValue.formatRangeValue)(clampedValue, percentageValue, formatLocale, format);
  return (0, _useRenderElement.useRenderElement)('span', componentProps, {
    ref: forwardedRef,
    props: [{
      'aria-hidden': true,
      children: typeof children === 'function' ? children(formattedValue, value) : formattedValue
    }, elementProps]
  });
});
if (process.env.NODE_ENV !== "production") MeterValue.displayName = "MeterValue";