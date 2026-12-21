'use client';

import * as React from 'react';
import { useControlled } from '@base-ui/utils/useControlled';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { NOOP } from "../../internals/noop.mjs";
import { useFieldRootContext } from "../../internals/field-root-context/FieldRootContext.mjs";
import { useFieldsetRootContext } from "../../fieldset/root/FieldsetRootContext.mjs";
import { useLabelableContext } from "../../internals/labelable-provider/LabelableContext.mjs";
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { PasswordFieldRootContext } from "./PasswordFieldRootContext.mjs";

/**
 * Provides the password visibility and the input's id to the other parts.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Password Field](https://base-ui.com/react/components/password-field)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export function PasswordFieldRoot(props) {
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
  const disabledFieldset = useFieldsetRootContext(true)?.disabled;
  const {
    disabled: fieldDisabled,
    state: fieldState
  } = useFieldRootContext();
  const disabled = disabledFieldset || fieldDisabled || disabledProp;

  // A Field control resolves its id as `controlId ?? id`. Inside a Field, an input without an
  // explicit id takes the Field's id, so only a standalone input needs a generated one.
  const {
    controlId,
    registerControlId
  } = useLabelableContext();
  const defaultId = useBaseUiId();
  const fallbackInputId = idProp ?? (registerControlId === NOOP ? defaultId : undefined);

  // An id on the input's render element wins, so the Input publishes it once mounted.
  const [renderedInputId, setRenderedInputId] = React.useState(undefined);
  const inputId = (renderedInputId ?? controlId ?? fallbackInputId) || undefined;
  const [revealed, setRevealedState] = useControlled({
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
  const requestRevealed = useStableCallback((reason, event, trigger) => {
    const currentRevealed = isControlled ? revealed : pendingRevealedRef.current;
    let nextRevealed = !currentRevealed;
    if (reason === REASONS.formSubmit) {
      nextRevealed = false;
    } else if (reason === REASONS.formReset) {
      nextRevealed = initialRevealed;
    }

    // A controlled parent may not have applied an earlier change yet, such as a reveal in a
    // transition, so a submit or reset is always reported.
    const alwaysReported = isControlled && reason !== REASONS.none;
    if (nextRevealed === currentRevealed && !alwaysReported) {
      return;
    }
    const eventDetails = createChangeEventDetails(reason, event, trigger);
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
  return /*#__PURE__*/_jsx(PasswordFieldRootContext.Provider, {
    value: contextValue,
    children: children
  });
}