'use client';

var _PrehydrationScript;
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useMergedRefs } from '@base-ui/utils/useMergedRefs';
import { visuallyHidden } from '@base-ui/utils/visuallyHidden';
import { ownerWindow } from '@base-ui/utils/owner';
import { script as prehydrationScript } from '#prehydration/slider/thumb';
import { clamp } from '@base-ui/utils/clamp';
import { formatNumber } from '@base-ui/utils/formatNumber';
import { contains } from '@base-ui/utils/shadowDom';
import { mergeProps } from "../../merge-props/index.mjs";
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { useIsHydrating } from "../../utils/useIsHydrating.mjs";
import { useFormatLocale } from "../../utils/useFormatLocale.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { valueToPercent } from "../../utils/valueToPercent.mjs";
import { ARROW_UP, ARROW_RIGHT, ARROW_LEFT, HOME, END, COMPOSITE_KEYS, PAGE_UP, PAGE_DOWN } from "../../internals/composite/composite.mjs";
import { useCompositeListItem } from "../../internals/composite/list/useCompositeListItem.mjs";
import { useDirection } from "../../internals/direction-context/DirectionContext.mjs";
import { PrehydrationScript } from "../../internals/PrehydrationScript.mjs";
import { useFieldRootContext } from "../../internals/field-root-context/FieldRootContext.mjs";
import { useSetFieldFocused } from "../../internals/field-root-context/useSetFieldFocused.mjs";
import { matchesFocusVisible } from "../../utils/popups/element.mjs";
import { useLabelableId } from "../../internals/labelable-provider/useLabelableId.mjs";
import { getMidpoint } from "../utils/getMidpoint.mjs";
import { getSliderValue } from "../utils/getSliderValue.mjs";
import { getDecimalPrecision } from "../../utils/decimal.mjs";
import { roundValueToStep } from "../utils/roundValueToStep.mjs";
import { useSliderRootContext } from "../root/SliderRootContext.mjs";
import { sliderStateAttributesMapping } from "../root/stateAttributesMapping.mjs";
import * as SliderThumbDataAttributes from "./SliderThumbDataAttributes.mjs";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const ALL_KEYS = new Set([...COMPOSITE_KEYS, PAGE_UP, PAGE_DOWN]);
function getDefaultAriaValueText(values, index, format, locale) {
  if (index < 0) {
    return undefined;
  }
  if (values.length === 2) {
    return `${formatNumber(values[index], locale, format)} ${index === 0 ? 'start' : 'end'} range`;
  }
  return format ? formatNumber(values[index], locale, format) : undefined;
}
function getNewValue(thumbValue, increment, direction, min, max) {
  const value = thumbValue + increment * direction;
  const roundedValue = Number(value.toFixed(Math.max(getDecimalPrecision(thumbValue), getDecimalPrecision(increment), getDecimalPrecision(min))));
  return clamp(roundedValue, min, max);
}

/**
 * The draggable part of the slider at the tip of the indicator.
 * Renders a `<div>` element and a nested `<input type="range">`.
 *
 * Documentation: [Base UI Slider](https://base-ui.com/react/components/slider)
 */
export const SliderThumb = /*#__PURE__*/React.forwardRef(function SliderThumb(componentProps, forwardedRef) {
  const {
    render,
    children: childrenProp,
    className,
    'aria-describedby': ariaDescribedByProp,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-valuetext': ariaValueTextProp,
    disabled: disabledProp = false,
    getAriaLabel: getAriaLabelProp,
    getAriaValueText: getAriaValueTextProp,
    id: idProp,
    index: indexProp,
    inputRef: inputRefProp,
    onBlur: onBlurProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    tabIndex: tabIndexProp,
    style,
    ...elementProps
  } = componentProps;
  const id = useBaseUiId(idProp);
  const {
    lastUsedThumbIndex,
    controlRef,
    validation,
    format,
    handleInputChange,
    inset,
    isArrayValue,
    labelId,
    largeStep,
    locale,
    form,
    name,
    pressedThumbCenterOffsetRef,
    pressedThumbIndexRef,
    renderBeforeHydration,
    setActive,
    setIndicatorPosition,
    state,
    thumbRefs
  } = useSliderRootContext();
  const {
    activeThumbIndex: activeIndex,
    disabled: contextDisabled,
    max,
    min,
    minStepsBetweenValues,
    orientation,
    step,
    values: sliderValues
  } = state;
  // Resolved here rather than in Root, since this part can hydrate later, e.g. inside Suspense.
  const formatLocale = useFormatLocale(locale);
  const direction = useDirection();
  const disabled = disabledProp || contextDisabled;
  const range = sliderValues.length > 1;
  const vertical = orientation === 'vertical';
  const rtl = direction === 'rtl';
  const {
    setTouched,
    validationMode
  } = useFieldRootContext();
  const thumbRef = React.useRef(null);
  const inputRef = React.useRef(null);
  const setFocused = useSetFieldFocused(disabled, inputRef);
  const restoringFocusVisibleRef = React.useRef(false);
  const defaultInputId = useBaseUiId();
  const labelableId = useLabelableId();
  const inputId = range ? defaultInputId : labelableId;
  const thumbMetadata = React.useMemo(() => ({
    inputId
  }), [inputId]);
  const {
    ref: listItemRef,
    index: compositeIndex
  } = useCompositeListItem({
    metadata: thumbMetadata
  });
  const index = !range ? 0 : indexProp ?? compositeIndex;
  const last = index === sliderValues.length - 1;
  const thumbValue = sliderValues[index];
  const thumbValuePercent = valueToPercent(thumbValue, min, max);
  const [positionPercent, setPositionPercent] = React.useState();
  const isHydrating = useIsHydrating();
  const safeLastUsedThumbIndex = lastUsedThumbIndex >= 0 && lastUsedThumbIndex < sliderValues.length ? lastUsedThumbIndex : -1;

  // The last position and indicator edge applied, including updates that haven't rendered yet.
  const appliedInsetRef = React.useRef([undefined, -1]);
  const getInsetPosition = useStableCallback(sync => {
    const control = controlRef.current;
    const thumb = thumbRef.current;
    if (!control || !thumb) {
      return;
    }
    const thumbRect = thumb.getBoundingClientRect();
    const controlRect = control.getBoundingClientRect();
    const side = vertical ? 'height' : 'width';

    // A hidden control measures 0, so keep the last position until it can be measured again.
    if (!controlRect[side]) {
      return;
    }

    // the total travel distance adjusted to account for the thumb size
    const controlSize = controlRect[side] - thumbRect[side];
    // px distance from the starting edge (inline-start or bottom) to the thumb center
    const thumbOffsetFromControlEdge = thumbRect[side] / 2 + controlSize * thumbValuePercent / 100;
    const nextPositionPercent = thumbOffsetFromControlEdge / controlRect[side] * 100;
    // `min === max` has no valid position, which hides the thumb.
    const nextInsetPosition = Number.isFinite(nextPositionPercent) ? nextPositionPercent : undefined;

    // The indicator edge this thumb drives: 0 = start, 1 = end, -1 = none.
    let indicatorEdge = -1;
    if (index === 0) {
      indicatorEdge = 0;
    } else if (last) {
      indicatorEdge = 1;
    }
    const [appliedPosition, appliedEdge] = appliedInsetRef.current;
    if (nextInsetPosition === appliedPosition && indicatorEdge === appliedEdge) {
      return;
    }
    appliedInsetRef.current = [nextInsetPosition, indicatorEdge];
    const update = () => {
      setPositionPercent(nextInsetPosition);
      if (indicatorEdge === 0) {
        setIndicatorPosition(prevPosition => [nextInsetPosition, prevPosition[1]]);
      } else if (indicatorEdge === 1) {
        setIndicatorPosition(prevPosition => [prevPosition[0], nextInsetPosition]);
      }
    };
    if (sync) {
      ReactDOM.flushSync(update);
    } else {
      update();
    }
  });
  useIsoLayoutEffect(() => {
    if (inset) {
      getInsetPosition();
    }
    // `index` and `last` decide which indicator edge this thumb drives.
  }, [getInsetPosition, inset, thumbValuePercent, index, last]);
  useIsoLayoutEffect(() => {
    if (!inset) {
      return undefined;
    }
    let resizeObserver;
    let cancelled = false;

    // The control's ref attaches after this descendant's layout effect runs.
    queueMicrotask(() => {
      const control = controlRef.current;
      const thumb = thumbRef.current;
      if (cancelled || !control || !thumb) {
        return;
      }
      const ResizeObserverCtor = ownerWindow(control).ResizeObserver;
      if (typeof ResizeObserverCtor === 'function') {
        // Observer callbacks run before paint; flush so a resize never paints a stale position.
        resizeObserver = new ResizeObserverCtor(() => getInsetPosition(true));
        resizeObserver.observe(control);
        resizeObserver.observe(thumb);
      }

      // Still before the first paint, so flush to avoid a frame with the thumb hidden.
      // The observer exists first, so an unmount during this flush disconnects it.
      getInsetPosition(true);
    });
    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
    };
  }, [controlRef, getInsetPosition, inset]);
  const startEdge = vertical ? 'bottom' : 'insetInlineStart';
  const crossOffsetProperty = vertical ? 'left' : 'top';
  let zIndex;
  if (activeIndex === index) {
    zIndex = range ? 2 : 1;
  } else if (range && safeLastUsedThumbIndex === index) {
    zIndex = 1;
  }
  let thumbStyle;
  if (!inset && !Number.isFinite(thumbValuePercent)) {
    thumbStyle = visuallyHidden;
  } else {
    thumbStyle = {
      position: 'absolute',
      [startEdge]: inset ? 'var(--position)' : `${thumbValuePercent}%`,
      [crossOffsetProperty]: '50%',
      translate: `${(vertical || !rtl ? -1 : 1) * 50}% ${(vertical ? 1 : -1) * 50}%`,
      zIndex,
      ...(inset && {
        ['--position']: `${positionPercent ?? 0}%`,
        visibility: renderBeforeHydration && isHydrating || positionPercent === undefined ? 'hidden' : undefined
      })
    };
  }
  let cssWritingMode;
  if (vertical) {
    cssWritingMode = rtl ? 'vertical-rl' : 'vertical-lr';
  }
  const ariaLabel = typeof getAriaLabelProp === 'function' ? getAriaLabelProp(index) : ariaLabelProp;
  const inputProps = mergeProps({
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledByProp ?? (ariaLabel == null ? labelId : undefined),
    'aria-describedby': ariaDescribedByProp,
    'aria-orientation': orientation,
    'aria-valuenow': thumbValue,
    'aria-valuetext': typeof getAriaValueTextProp === 'function' ? getAriaValueTextProp(formatNumber(thumbValue, formatLocale, format), thumbValue, index) : ariaValueTextProp ?? getDefaultAriaValueText(sliderValues, index, format, formatLocale),
    disabled,
    form,
    id: inputId,
    max,
    min,
    name,
    onChange(event) {
      handleInputChange(event.currentTarget.valueAsNumber, index, event);
    },
    onFocus(event) {
      const isRestoringFocusVisible = restoringFocusVisibleRef.current;
      restoringFocusVisibleRef.current = false;
      setActive(index);
      setFocused(true);
      if (isRestoringFocusVisible) {
        event.stopPropagation();
      }
    },
    onBlur(event) {
      if (restoringFocusVisibleRef.current) {
        event.stopPropagation();
        return;
      }
      setActive(-1);

      // Keep field-level blur logic from running while focus moves to another thumb
      // of the same slider, so validation doesn't commit mid-interaction.
      if (thumbRefs.current.some(thumb => contains(thumb, event.relatedTarget))) {
        return;
      }
      setTouched(true);
      setFocused(false);
      if (validationMode === 'onBlur') {
        validation.commit(getSliderValue(thumbValue, index, min, max, isArrayValue, sliderValues));
      }
    },
    onKeyDown(event) {
      const {
        key
      } = event;
      if (event.defaultPrevented || !ALL_KEYS.has(key)) {
        return;
      }
      if (COMPOSITE_KEYS.has(key)) {
        event.stopPropagation();
      }
      let newValue;
      if (key === END) {
        newValue = range && Number.isFinite(sliderValues[index + 1]) ? sliderValues[index + 1] - step * minStepsBetweenValues : max;
      } else if (key === HOME) {
        newValue = range && Number.isFinite(sliderValues[index - 1]) ? sliderValues[index - 1] + step * minStepsBetweenValues : min;
      } else {
        // The remaining keys are the arrow and page keys.
        const forward = key === ARROW_UP || key === PAGE_UP || key === (rtl ? ARROW_LEFT : ARROW_RIGHT);
        newValue = getNewValue(roundValueToStep(thumbValue, step, min), event.shiftKey || key === PAGE_UP || key === PAGE_DOWN ? largeStep : step, forward ? 1 : -1, min, max);
      }
      const input = event.currentTarget;
      if (!matchesFocusVisible(input)) {
        restoringFocusVisibleRef.current = true;
        input.blur();
        input.focus({
          preventScroll: true,
          // Show `:focus-visible` after keyboard interaction, even if the
          // thumb was previously focused by a pointer.
          focusVisible: true
        });
      }
      handleInputChange(newValue, index, event);
      event.preventDefault();
    },
    step,
    style: {
      ...visuallyHidden,
      // So that VoiceOver's focus indicator matches the thumb's position and dimensions
      top: 0,
      width: '100%',
      height: '100%',
      writingMode: cssWritingMode
    },
    tabIndex: tabIndexProp,
    type: 'range',
    value: thumbValue ?? ''
  }, props => validation.getValidationProps(disabled, props), {
    // Attached to the `input` (not the thumb wrapper) so `event.currentTarget` is the
    // input, matching `onKeyDown`. The synthetic blur/focus dispatched while restoring
    // `:focus-visible` is internal and must not be forwarded to the user's handlers.
    onFocus(event) {
      if (!restoringFocusVisibleRef.current) {
        onFocusProp?.(event);
      }
    },
    onBlur(event) {
      if (!restoringFocusVisibleRef.current) {
        onBlurProp?.(event);
      }
    },
    onKeyDown: onKeyDownProp
  });
  const mergedInputRef = useMergedRefs(inputRef, validation.inputRef, inputRefProp);
  return useRenderElement('div', componentProps, {
    state: {
      ...state,
      disabled
    },
    ref: [forwardedRef, listItemRef, thumbRef],
    props: [{
      [SliderThumbDataAttributes.index]: index,
      children: /*#__PURE__*/_jsxs(React.Fragment, {
        children: [childrenProp, /*#__PURE__*/_jsx("input", {
          ref: mergedInputRef,
          ...inputProps,
          suppressHydrationWarning: true
        }), inset && last && renderBeforeHydration && (_PrehydrationScript || (_PrehydrationScript = /*#__PURE__*/_jsx(PrehydrationScript, {
          script: prehydrationScript
        })))]
      }),
      id,
      onPointerDown(event) {
        // Keep disabled thumbs from writing transient pointer state.
        if (disabled) {
          return;
        }
        pressedThumbIndexRef.current = index;
        pressedThumbCenterOffsetRef.current = (vertical ? event.clientY : event.clientX) - getMidpoint(event.currentTarget, vertical);
      },
      style: thumbStyle,
      suppressHydrationWarning: renderBeforeHydration || undefined
    }, elementProps],
    stateAttributesMapping: sliderStateAttributesMapping
  });
});
if (process.env.NODE_ENV !== "production") SliderThumb.displayName = "SliderThumb";