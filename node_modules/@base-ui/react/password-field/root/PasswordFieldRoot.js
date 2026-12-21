"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PasswordFieldRoot = PasswordFieldRoot;
var React = _interopRequireWildcard(require("react"));
var _useControlled = require("@base-ui/utils/useControlled");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _noop = require("../../internals/noop");
var _FieldRootContext = require("../../internals/field-root-context/FieldRootContext");
var _FieldsetRootContext = require("../../fieldset/root/FieldsetRootContext");
var _LabelableContext = require("../../internals/labelable-provider/LabelableContext");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _PasswordFieldRootContext = require("./PasswordFieldRootContext");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Provides the password visibility and the input's id to the other parts.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */function PasswordFieldRoot(props) {
  const {
    id: idProp,
    revealed: revealedProp,
    defaultRevealed = false,
    onRevealedChange,
    disabled: disabledProp = false,
    children
  } = props;

  // A native `<fieldset disabled>` doesn't disable a non-native toggle, so the Fieldset's state is
  // read directly, as `Field.Root` does, for a field that isn't wrapped in one.
  const disabledFieldset = (0, _FieldsetRootContext.useFieldsetRootContext)(true)?.disabled;
  const {
    disabled: fieldDisabled,
    state: fieldState
  } = (0, _FieldRootContext.useFieldRootContext)();
  const disabled = disabledFieldset || fieldDisabled || disabledProp;

  // A Field control resolves its id as `controlId ?? id`. Inside a Field, an input without an
  // explicit id takes the Field's id, so only a standalone input needs a generated one.
  const {
    controlId,
    registerControlId
  } = (0, _LabelableContext.useLabelableContext)();
  const defaultId = (0, _useBaseUiId.useBaseUiId)();
  const fallbackInputId = idProp ?? (registerControlId === _noop.NOOP ? defaultId : undefined);

  // An id on the input's render element wins, so the Input publishes it once mounted.
  const [renderedInputId, setRenderedInputId] = React.useState(undefined);
  const inputId = (renderedInputId ?? controlId ?? fallbackInputId) || undefined;
  const [revealed, setRevealedState] = (0, _useControlled.useControlled)({
    controlled: revealedProp,
    default: defaultRevealed,
    name: 'PasswordField',
    state: 'revealed'
  });
  const isControlled = revealedProp !== undefined;
  const [initialRevealed] = React.useState(revealed);
  const inputRef = React.useRef(null);
  // Uncontrolled, the visibility that the latest accepted change leads to. A handler can toggle,
  // reset and submit in one go, before any of them renders, so each change applies to the one
  // before it.
  const pendingRevealedRef = React.useRef(revealed);

  // Submitting the owning form hides the password, and resetting it restores the initial
  // visibility. Neither has to happen before the browser reads the form, because `autocomplete`
  // and mounting as a password protect the value whatever its type is then.
  const requestRevealed = (0, _useStableCallback.useStableCallback)((reason, event, trigger) => {
    const currentRevealed = isControlled ? revealed : pendingRevealedRef.current;
    let nextRevealed = !currentRevealed;
    if (reason === _reasons.REASONS.formSubmit) {
      nextRevealed = false;
    } else if (reason === _reasons.REASONS.formReset) {
      nextRevealed = initialRevealed;
    }

    // A controlled parent may not have applied an earlier change yet, such as a reveal in a
    // transition, so a submit or reset is always reported.
    const alwaysReported = isControlled && reason !== _reasons.REASONS.none;
    if (nextRevealed === currentRevealed && !alwaysReported) {
      return;
    }
    const eventDetails = (0, _createBaseUIEventDetails.createChangeEventDetails)(reason, event, trigger);
    onRevealedChange?.(nextRevealed, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }
    if (!isControlled) {
      pendingRevealedRef.current = nextRevealed;
    }
    setRevealedState(nextRevealed);
  });
  const state = React.useMemo(() => ({
    ...fieldState,
    disabled,
    revealed
  }), [fieldState, disabled, revealed]);
  const contextValue = React.useMemo(() => ({
    state,
    requestRevealed,
    inputId,
    fallbackInputId,
    setRenderedInputId,
    inputRef
  }), [state, requestRevealed, inputId, fallbackInputId]);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_PasswordFieldRootContext.PasswordFieldRootContext.Provider, {
    value: contextValue,
    children: children
  });
}