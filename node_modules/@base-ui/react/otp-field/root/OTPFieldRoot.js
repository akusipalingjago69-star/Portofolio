"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.OTPFieldRoot = void 0;
var React = _interopRequireWildcard(require("react"));
var _safeReact = require("@base-ui/utils/safeReact");
var _clamp = require("@base-ui/utils/clamp");
var _useControlled = require("@base-ui/utils/useControlled");
var _useMergedRefs = require("@base-ui/utils/useMergedRefs");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useValueAsRef = require("@base-ui/utils/useValueAsRef");
var _visuallyHidden = require("@base-ui/utils/visuallyHidden");
var _warn = require("@base-ui/utils/warn");
var _owner = require("@base-ui/utils/owner");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _CompositeList = require("../../internals/composite/list/CompositeList");
var _FieldRootContext = require("../../internals/field-root-context/FieldRootContext");
var _useRegisterFieldControl = require("../../internals/field-register-control/useRegisterFieldControl");
var _FormContext = require("../../internals/form-context/FormContext");
var _LabelableContext = require("../../internals/labelable-provider/LabelableContext");
var _useAriaLabelledBy = require("../../internals/labelable-provider/useAriaLabelledBy");
var _useLabelableId = require("../../internals/labelable-provider/useLabelableId");
var _useRenderElement = require("../../internals/useRenderElement");
var _useValueChanged = require("../../internals/useValueChanged");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _handleHiddenInputInvalid = require("../../internals/handleHiddenInputInvalid");
var _OTPFieldRootContext = require("./OTPFieldRootContext");
var _stateAttributesMapping = require("../utils/stateAttributesMapping");
var _otp = require("../utils/otp");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Groups all OTP field parts and manages their state.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI OTP Field](https://base-ui.com/react/components/otp-field)
 */
const OTPFieldRoot = exports.OTPFieldRoot = /*#__PURE__*/React.forwardRef(function OTPFieldRoot(componentProps, forwardedRef) {
  const {
    'aria-describedby': ariaDescribedByProp,
    'aria-labelledby': ariaLabelledByProp,
    id: idProp,
    autoComplete = 'one-time-code',
    defaultValue = '',
    value: valueProp,
    onValueChange,
    onValueComplete: onValueCompleteProp,
    form,
    length,
    autoSubmit = false,
    mask = false,
    inputMode: inputModeProp,
    validationType = 'numeric',
    normalizeValue,
    disabled: disabledProp = false,
    readOnly = false,
    required = false,
    name: nameProp,
    onValueInvalid,
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const {
    setDirty,
    validityData,
    disabled: fieldDisabled,
    setFilled,
    invalid,
    name: fieldName,
    state: fieldState,
    validation,
    validationMode,
    setFocused: setFieldFocused,
    setTouched
  } = (0, _FieldRootContext.useFieldRootContext)();
  const {
    clearErrors
  } = (0, _FormContext.useFormContext)();
  const {
    getDescriptionProps,
    labelId
  } = (0, _LabelableContext.useLabelableContext)();
  const disabled = fieldDisabled || disabledProp;
  const name = fieldName ?? nameProp;
  const [valueUnwrapped, setValueUnwrapped] = (0, _useControlled.useControlled)({
    controlled: valueProp,
    default: defaultValue,
    name: 'OTPField',
    state: 'value'
  });
  const rootRef = React.useRef(null);
  const inputRefs = React.useRef([]);
  const hiddenInputElementRef = React.useRef(null);
  const pendingFocusRef = React.useRef(null);
  const pendingCompleteValueRef = React.useRef(null);
  const firstInputRef = React.useMemo(() => ({
    get current() {
      return inputRefs.current[0] ?? null;
    }
  }), []);
  const id = (0, _useLabelableId.useLabelableId)({
    id: idProp
  });
  const ariaLabelledBy = (0, _useAriaLabelledBy.useAriaLabelledBy)(ariaLabelledByProp, labelId, firstInputRef, true, id);
  const inputAriaLabelledBy = ariaLabelledByProp == null ? ariaLabelledBy : undefined;
  const descriptionIds = [ariaDescribedByProp, getDescriptionProps({})['aria-describedby']].join(' ').match(/\S+/g);
  const ariaDescribedBy = descriptionIds ? Array.from(new Set(descriptionIds)).join(' ') : undefined;
  const validationConfig = (0, _otp.getOTPValidationConfig)(validationType);
  const pattern = validationConfig?.slotPattern;
  const hiddenInputPattern = validationConfig?.getRootPattern(length);
  const inputMode = inputModeProp ?? validationConfig?.inputMode;
  const hasValidLength = Number.isInteger(length) && length > 0;
  const value = (0, _otp.normalizeOTPValue)(valueUnwrapped, length, validationType, normalizeValue);
  const valueRef = (0, _useValueAsRef.useValueAsRef)(value);
  const filled = value !== '';
  const [inputCount, setInputCount] = React.useState(0);
  const [focusedIndex, setFocusedIndex] = React.useState(() => Math.min(value.length, length - 1));
  const [focused, setFocusedState] = React.useState(false);
  const activeIndex = focused ? Math.min(focusedIndex, Math.max(length - 1, 0)) : Math.min(value.length, length - 1);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    setFilled(filled);
  }, [filled, setFilled]);

  /* istanbul ignore else -- `process.env.NODE_ENV` is a build-time constant under test */
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    React.useEffect(() => {
      if (!hasValidLength) {
        (0, _warn.warn)(`<OTPField.Root> \`length\` must be a positive integer. Received \`length={${String(length)}}\`.`, _safeReact.SafeReact.captureOwnerStack?.() || '');
      }
    }, [hasValidLength, length]);

    // eslint-disable-next-line react-hooks/rules-of-hooks
    React.useEffect(() => {
      if (hasValidLength && inputCount !== 0 && inputCount !== length) {
        (0, _warn.warn)('<OTPField.Root> `length` must match the number of rendered ' + `<OTPField.Input /> parts. Received \`length={${length}}\` but rendered ` + `${inputCount} input${inputCount === 1 ? '' : 's'}.`, _safeReact.SafeReact.captureOwnerStack?.() || '');
      }
    }, [hasValidLength, inputCount, length]);
  }
  (0, _useRegisterFieldControl.useRegisterFieldControl)(firstInputRef, id, value, undefined, !disabled, nameProp);
  const focusInput = (0, _useStableCallback.useStableCallback)(index => {
    const targetIndex = (0, _clamp.clamp)(index, 0, Math.max(inputRefs.current.length - 1, 0));
    const target = inputRefs.current[targetIndex];
    target?.focus();
    target?.select();
  });
  function completeValue(completedValue, eventDetails) {
    onValueCompleteProp?.(completedValue, eventDetails);
    if (!autoSubmit) {
      return;
    }

    // Not `validation.inputRef`: outside a Field, every control shares it.
    // The hidden input only renders for a valid `length` and the slots may be portaled,
    // so prefer the hidden input's form before falling back to the first slot.
    let formElement = hiddenInputElementRef.current?.form ?? inputRefs.current[0]?.form ?? null;
    if (form) {
      const associatedElement = (0, _owner.ownerDocument)(rootRef.current).getElementById(form);
      if (associatedElement?.tagName === 'FORM') {
        formElement = associatedElement;
      }
    }
    if (formElement && typeof formElement.requestSubmit === 'function') {
      formElement.requestSubmit();
    }
  }
  (0, _useValueChanged.useValueChanged)(value, () => {
    clearErrors(name);
    setDirty(value !== validityData.initialValue);
    validation.change(value);
    const pendingFocus = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (pendingFocus?.value === value) {
      focusInput(pendingFocus.index);
    }

    // When the value shrinks externally, move focus off slots past the first empty one so typing
    // and Backspace keep working.
    const focusedElement = (0, _shadowDom.activeElement)((0, _owner.ownerDocument)(rootRef.current));
    if (focusedElement && inputRefs.current.indexOf(focusedElement) > value.length) {
      focusInput(value.length);
      // Slots may not have their updated indexes yet when leading slots unmount, so sync the
      // tab stop with the redirect target directly.
      setFocusedIndex(value.length);
    }
    const pendingCompleteValue = pendingCompleteValueRef.current;
    pendingCompleteValueRef.current = null;
    if (pendingCompleteValue?.value === value) {
      completeValue(value, pendingCompleteValue.eventDetails);
    }
  });
  const setValue = (0, _useStableCallback.useStableCallback)((nextValue, reason, event, focusIndex) => {
    const normalizedValue = (0, _otp.normalizeOTPValue)(nextValue, length, validationType, normalizeValue);
    const canComplete = reason === _reasons.REASONS.inputChange || reason === _reasons.REASONS.inputPaste;
    const completeEventDetails = canComplete && normalizedValue.length === length && (valueRef.current.length !== length || reason === _reasons.REASONS.inputPaste) ? (0, _createBaseUIEventDetails.createGenericEventDetails)(reason, event) : null;
    if (normalizedValue === valueRef.current) {
      if (completeEventDetails != null) {
        completeValue(normalizedValue, completeEventDetails);
      }
      return null;
    }
    const details = (0, _createBaseUIEventDetails.createChangeEventDetails)(reason, event);
    onValueChange?.(normalizedValue, details);
    if (details.isCanceled) {
      return null;
    }
    setValueUnwrapped(normalizedValue);
    if (focusIndex != null) {
      pendingFocusRef.current = {
        index: focusIndex,
        value: normalizedValue
      };
    }
    if (completeEventDetails != null) {
      pendingCompleteValueRef.current = {
        value: normalizedValue,
        eventDetails: completeEventDetails
      };
    } else if (normalizedValue.length !== length) {
      pendingCompleteValueRef.current = null;
    }
    return normalizedValue;
  });
  const normalizeInput = (0, _useStableCallback.useStableCallback)((rawValue, reason, event) => {
    const [normalizedValue, didRejectCharacters] = (0, _otp.normalizeOTPValueWithDetails)(rawValue, length, validationType, normalizeValue);
    if (didRejectCharacters) {
      onValueInvalid?.(rawValue, (0, _createBaseUIEventDetails.createGenericEventDetails)(reason, event));
    }
    return normalizedValue;
  });
  const handleInputFocus = (0, _useStableCallback.useStableCallback)((index, event) => {
    if (index > valueRef.current.length) {
      focusInput(Math.min(valueRef.current.length, length - 1));
      return;
    }
    setFocusedIndex(index);
    event.currentTarget.select();
  });
  const handleInputBlur = (0, _useStableCallback.useStableCallback)(event => {
    if ((0, _shadowDom.contains)(rootRef.current, event.relatedTarget)) {
      return;
    }
    setTouched(true);
    setFocusedState(false);
    setFieldFocused(false);
    if (validationMode === 'onBlur') {
      validation.commit(valueRef.current);
    }
  });
  const state = React.useMemo(() => ({
    ...fieldState,
    complete: value.length === length,
    disabled,
    filled,
    focused,
    length,
    readOnly,
    required,
    value
  }), [disabled, fieldState, filled, focused, length, readOnly, required, value]);
  const contextValue = React.useMemo(() => ({
    autoComplete,
    activeIndex,
    form,
    focusInput,
    handleInputBlur,
    handleInputFocus,
    id,
    inputMode,
    inputAriaLabelledBy,
    invalid,
    mask,
    pattern,
    normalizeInput,
    normalizeValue,
    setValue,
    setFocused: setFocusedState,
    state,
    validationType
  }), [activeIndex, autoComplete, focusInput, form, handleInputBlur, handleInputFocus, id, inputMode, inputAriaLabelledBy, invalid, mask, pattern, normalizeInput, normalizeValue, setValue, state, validationType]);
  const element = (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: [forwardedRef, rootRef],
    state,
    props: [{
      role: 'group',
      'aria-describedby': ariaDescribedBy,
      'aria-labelledby': ariaLabelledBy
    }, elementProps],
    stateAttributesMapping: _stateAttributesMapping.rootStateAttributesMapping
  });
  const hiddenInputRef = (0, _useMergedRefs.useMergedRefs)(validation.inputRef, hiddenInputElementRef);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_CompositeList.CompositeList, {
    elementsRef: inputRefs,
    onMapChange: newMap => {
      setInputCount(newMap.size);
    },
    children: /*#__PURE__*/(0, _jsxRuntime.jsxs)(_OTPFieldRootContext.OTPFieldRootContext.Provider, {
      value: contextValue,
      children: [element, hasValidLength && /*#__PURE__*/(0, _jsxRuntime.jsx)("input", {
        ...validation.getValidationProps(disabled, {
          onFocus() {
            focusInput(0);
          },
          onChange(event) {
            if (event.nativeEvent.defaultPrevented || disabled || readOnly) {
              return;
            }
            const {
              nativeEvent
            } = event;
            const committedValue = setValue(normalizeInput(event.currentTarget.value, _reasons.REASONS.inputChange, nativeEvent), _reasons.REASONS.inputChange, nativeEvent);
            if (committedValue) {
              pendingFocusRef.current = {
                index: committedValue.length - 1,
                value: committedValue
              };
            }
          }
        }),
        ref: hiddenInputRef,
        type: "text",
        id: id && name == null ? `${id}-hidden-input` : undefined,
        form: form,
        name: name,
        value: value,
        autoComplete: autoComplete,
        inputMode: inputMode,
        minLength: length,
        maxLength: length,
        pattern: hiddenInputPattern,
        disabled: disabled,
        readOnly: readOnly,
        required: required,
        "aria-hidden": true,
        tabIndex: -1,
        style: name ? _visuallyHidden.visuallyHiddenInput : _visuallyHidden.visuallyHiddenInputPinned,
        onInvalid: _handleHiddenInputInvalid.handleHiddenInputInvalid
      })]
    })
  });
});
if (process.env.NODE_ENV !== "production") OTPFieldRoot.displayName = "OTPFieldRoot";