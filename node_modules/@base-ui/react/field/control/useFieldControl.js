"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useFieldControl = useFieldControl;
var React = _interopRequireWildcard(require("react"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _FieldRootContext = require("../../internals/field-root-context/FieldRootContext");
var _useSetFieldFocused = require("../../internals/field-root-context/useSetFieldFocused");
var _useRegisterFieldControl = require("../../internals/field-register-control/useRegisterFieldControl");
var _FormContext = require("../../internals/form-context/FormContext");
var _LabelableContext = require("../../internals/labelable-provider/LabelableContext");
var _useLabelableId = require("../../internals/labelable-provider/useLabelableId");
var _useValueChanged = require("../../internals/useValueChanged");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _FieldControlOwnerContext = require("./FieldControlOwnerContext");
/**
 * The behavior of `Field.Control`: its id, value, dirty, filled, focused and touched state, and
 * validation. Components whose value is a plain text input, such as `PasswordField.Input`, render
 * their own element with these props so they can add their own state.
 *
 * Rendered as another control's render element, it passes the owner's props through and calls
 * its own `onValueChange`, so the Field sees one control. The owner's `value` and
 * `onValueChange` drive the Field, so set them on the owner.
 */
function useFieldControl(componentProps) {
  const {
    render,
    className,
    id: idProp,
    name: nameProp,
    value,
    disabled: disabledProp = false,
    onValueChange,
    defaultValue,
    autoFocus = false,
    style,
    ...elementProps
  } = componentProps;
  const {
    state: fieldState,
    name: fieldName,
    disabled: fieldDisabled,
    setTouched,
    setDirty,
    validityData,
    setFilled,
    validationMode,
    validation
  } = (0, _FieldRootContext.useFieldRootContext)();
  const {
    clearErrors,
    elementRef: formElementRef,
    submitCountRef
  } = (0, _FormContext.useFormContext)();
  const ownerState = React.useContext(_FieldControlOwnerContext.FieldControlOwnerContext);
  const owned = ownerState !== undefined;
  const disabled = fieldDisabled || disabledProp;
  const name = fieldName ?? nameProp;
  const state = {
    ...fieldState,
    disabled
  };
  const {
    labelId
  } = (0, _LabelableContext.useLabelableContext)();
  const id = (0, _useLabelableId.useLabelableId)({
    id: idProp,
    enabled: !owned
  });
  const isControlled = value !== undefined;
  const initialValue = validityData.initialValue ?? '';
  // The DOM value is always a string, so dirty comparisons must serialize the controlled value.
  const serializedValue = value == null ? undefined : String(value);
  const getValueFromInput = (0, _useStableCallback.useStableCallback)(() => validation.inputRef.current?.value);
  (0, _useRegisterFieldControl.useRegisterFieldControl)(validation.inputRef, id, serializedValue, getValueFromInput, !disabled && !owned, nameProp);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (owned) {
      return;
    }
    const currentValue = serializedValue ?? validation.inputRef.current?.value;
    if (currentValue !== undefined) {
      setFilled(currentValue !== '');
    }
  }, [owned, serializedValue, defaultValue, validation.inputRef, setFilled]);
  (0, _useValueChanged.useValueChanged)(serializedValue, () => {
    if (owned || serializedValue === undefined) {
      return;
    }
    clearErrors(name);
    setDirty(serializedValue !== initialValue);
    validation.change(serializedValue);
  });
  const inputRef = React.useRef(null);
  const setFocused = (0, _useSetFieldFocused.useSetFieldFocused)(disabled, inputRef);
  const enterValidationTimeout = (0, _useTimeout.useTimeout)();
  const baseProps = {
    id,
    disabled,
    name,
    autoFocus,
    ...(isControlled ? {
      value
    } : {
      defaultValue
    })
  };
  if (owned) {
    return {
      state: ownerState,
      ref: inputRef,
      props: [{
        ...baseProps,
        onChange(event) {
          onValueChange?.(event.currentTarget.value, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.none, event.nativeEvent));
        }
      }, elementProps]
    };
  }
  const props = [{
    ...baseProps,
    ref: validation.inputRef,
    'aria-labelledby': labelId,
    onChange(event) {
      const inputValue = event.currentTarget.value;
      const details = (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.none, event.nativeEvent);
      onValueChange?.(inputValue, details);

      // Controlled values sync from the `value` prop instead, so that a value the consumer
      // rejects or rewrites never reaches the field state.
      if (isControlled) {
        return;
      }

      // `validation.change` reads `markedDirtyRef`, so update dirty before validating.
      setDirty(inputValue !== initialValue);
      setFilled(inputValue !== '');

      // Workaround for https://github.com/react/react/issues/9023
      if (!event.nativeEvent.defaultPrevented && !details.isCanceled) {
        clearErrors(name);
        validation.change(inputValue);
      }
    },
    onFocus() {
      setFocused(true);
    },
    onBlur(event) {
      setTouched(true);
      setFocused(false);
      if (validationMode === 'onBlur') {
        const inputValue = event.currentTarget.value;
        validation.commit(inputValue);
        if (isControlled) {
          // Controlled blur handlers can normalize the value before this microtask runs.
          // A rewrite back to the initial value is a programmatic reset: the field looks
          // pristine, so committing it would only surface `valueMissing` noise.
          queueMicrotask(() => {
            const nextValue = validation.inputRef.current?.value;
            if (nextValue !== undefined && nextValue !== inputValue && nextValue !== initialValue) {
              validation.commit(nextValue);
            }
          });
        }
      }
    },
    onKeyDown(event) {
      const input = event.currentTarget;
      if (input.tagName === 'INPUT' && event.key === 'Enter') {
        setTouched(true);
        if (input.form && input.form === formElementRef.current && !event.defaultPrevented) {
          const submitCount = submitCountRef.current;

          // Implicit submission runs after keydown. Fall back unless Form handles it first.
          enterValidationTimeout.start(0, () => {
            if (submitCountRef.current === submitCount) {
              validation.commit(input.value);
            }
          });
        } else {
          validation.commit(input.value);
        }
      }
    }
  }, elementProps, externalProps => validation.getValidationProps(disabled, externalProps)];
  return {
    state,
    ref: inputRef,
    props
  };
}