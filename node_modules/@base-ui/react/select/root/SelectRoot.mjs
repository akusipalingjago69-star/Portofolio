'use client';

import * as React from 'react';
import { visuallyHiddenInput, visuallyHiddenInputPinned } from '@base-ui/utils/visuallyHidden';
import { useMergedRefs } from '@base-ui/utils/useMergedRefs';
import { useOnFirstRender } from '@base-ui/utils/useOnFirstRender';
import { usePreviousValue } from '@base-ui/utils/usePreviousValue';
import { isElementDisabled } from '@base-ui/utils/isElementDisabled';
import { useControlled } from '@base-ui/utils/useControlled';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useValueAsRef } from '@base-ui/utils/useValueAsRef';
import { EMPTY_ARRAY, EMPTY_OBJECT } from '@base-ui/utils/empty';
import { useClick } from "../../utils/popups/interactions/useClick.mjs";
import { useDismiss } from "../../utils/popups/interactions/useDismiss.mjs";
import { useListNavigation } from "../../utils/popups/interactions/useListNavigation.mjs";
import { usePopupTypeahead } from "../../utils/popups/interactions/usePopupTypeahead.mjs";
import { SelectDisabledContext, SelectRootContext, SelectSelectionContext } from "./SelectRootContext.mjs";
import { useFieldRootContext } from "../../internals/field-root-context/FieldRootContext.mjs";
import { useRegisterFieldControl } from "../../internals/field-register-control/useRegisterFieldControl.mjs";
import { useLabelableId } from "../../internals/labelable-provider/useLabelableId.mjs";
import { SelectStore, selectors } from "../store.mjs";
import { createChangeEventDetails, createGenericEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { getHighlightReason } from "../../utils/getHighlightReason.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { FOCUSABLE_POPUP_PROPS } from "../../utils/popups/popupStoreUtils.mjs";
import { useFormContext } from "../../internals/form-context/FormContext.mjs";
import { stringifyAsLabel, stringifyAsValue } from "../../internals/resolveValueLabel.mjs";
import { compareItemEquality, defaultItemEquality, isSelectedValueDirty } from "../../internals/itemEquality.mjs";
import { useValueChanged } from "../../internals/useValueChanged.mjs";
import { useOpenInteractionType } from "../../utils/popups/interactions/useOpenInteractionType.mjs";
import { normalizeScrollOffset } from "../../utils/scrollEdges.mjs";
import { getMaxScrollTop } from "../popup/utils.mjs";
import { mergeProps } from "../../merge-props/index.mjs";
import { NOOP } from "../../internals/noop.mjs";
import { getHiddenInputType } from "../../internals/getHiddenInputType.mjs";
import { useSingleAnchorPopupRoot } from "../../utils/popups/popupRoot.mjs";
import { createInitialPopupStoreState, createPopupStoreContext } from "../../utils/popups/store.mjs";
import { handleHiddenInputInvalid } from "../../internals/handleHiddenInputInvalid.mjs";
import { SelectFilterProviderContext } from "../filter-provider/SelectFilterProviderContext.mjs";

/** Set by the filter root, which keeps real focus on its input inside the popup. */
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function SelectRootInternal(props) {
  const {
    id,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    name: nameProp,
    form,
    autoComplete,
    disabled: disabledProp = false,
    readOnly = false,
    required = false,
    modal = true,
    actionsRef,
    inputRef,
    onOpenChangeComplete,
    items,
    multiple = false,
    itemToStringLabel,
    itemToStringValue,
    isItemEqualToValue = defaultItemEquality,
    highlightItemOnHover = true,
    onItemHighlighted,
    children,
    filterable = false,
    allowEscape,
    resetOnPointerLeave
  } = props;
  const {
    clearErrors
  } = useFormContext();
  const {
    setDirty,
    setTouched,
    setFocused,
    validityData,
    setFilled,
    name: fieldName,
    disabled: fieldDisabled,
    validation,
    validationMode,
    setValidityData
  } = useFieldRootContext();
  const generatedId = useLabelableId({
    id
  });
  const disabled = fieldDisabled || disabledProp;
  const name = fieldName ?? nameProp;
  const [value, setValueUnwrapped] = useControlled({
    controlled: valueProp,
    default: multiple ? defaultValue ?? EMPTY_ARRAY : defaultValue,
    name: 'Select',
    state: 'value'
  });
  const listRef = React.useRef([]);
  const labelsRef = React.useRef([]);
  const popupRef = React.useRef(null);
  const scrollHandlerRef = React.useRef(null);
  const scrollArrowsMountedCountRef = React.useRef(0);
  const valueRef = React.useRef(null);
  const valuesRef = React.useRef([]);
  const typingRef = React.useRef(false);
  const firstItemTextRef = React.useRef(null);
  const itemTextRefsRef = React.useRef(EMPTY_ARRAY);
  const selectionRef = React.useRef({
    allowSelectedMouseUp: false,
    allowUnselectedMouseUp: false,
    dragY: 0
  });
  const alignItemWithTriggerActiveRef = React.useRef(false);
  const initialValueRef = React.useRef(value);

  // Calls `onOpenChange` for every open change that isn't ignored, then applies the select's own
  // handling of an accepted change before the store commits it.
  const handleOpenChange = useStableCallback((nextOpen, eventDetails) => {
    onOpenChange?.(nextOpen, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }
    if (!nextOpen && (eventDetails.reason === REASONS.focusOut || eventDetails.reason === REASONS.outsidePress)) {
      setTouched(true);
      setFocused(false);
      if (validationMode === 'onBlur') {
        validation.commit(value);
      }
    }
  });
  const {
    store,
    open
  } = useSingleAnchorPopupRoot({
    open: openProp,
    defaultOpen,
    onOpenChange: handleOpenChange,
    onOpenChangeComplete,
    actionsRef
  }, (initialState, defaultPopupId) => new SelectStore({
    ...createInitialPopupStoreState(defaultPopupId),
    ...initialState,
    id: generatedId,
    labelId: undefined,
    modal,
    selectionMode: multiple ? 'multiple' : 'single',
    disabled,
    readOnly,
    required,
    highlightItemOnHover,
    itemToStringLabel,
    itemToStringValue,
    isItemEqualToValue,
    selectedValue: value,
    items,
    forceMounted: false,
    openMethod: null,
    instantType: undefined,
    activeIndex: null,
    selectedIndex: null,
    itemRoot: {
      props: EMPTY_OBJECT,
      multiple,
      disabled,
      readOnly,
      isItemEqualToValue
    },
    triggerElement: null,
    listElement: null,
    popupSide: null,
    scrollUpArrowVisible: false,
    scrollDownArrowVisible: false,
    hasScrollArrows: false,
    keyboardOpen: false,
    navigateFromSelected: false,
    inputProps: EMPTY_OBJECT,
    highlightedItem: undefined,
    itemValues: EMPTY_ARRAY,
    selectionAnchor: value
  }, {
    ...createPopupStoreContext(),
    isItemEqualToValue,
    setValue: NOOP,
    onItemToggle: NOOP,
    handleScrollArrowVisibility: NOOP,
    syncHighlight: NOOP,
    listRef,
    popupRef,
    scrollHandlerRef,
    scrollArrowsMountedCountRef,
    valueRef,
    valuesRef,
    labelsRef,
    typingRef,
    selectionRef,
    firstItemTextRef,
    itemTextRefsRef,
    alignItemWithTriggerActiveRef,
    initialValueRef,
    filterable
  }, selectors));
  const {
    openMethod,
    triggerProps: interactionTypeProps
  } = useOpenInteractionType(open);
  const activeIndex = store.useState('activeIndex');
  const selectedIndex = store.useState('selectedIndex');
  const keyboardOpen = store.useState('keyboardOpen');
  const navigateFromSelected = store.useState('navigateFromSelected');
  const triggerElement = store.useState('triggerElement');
  const previousOpenMethod = usePreviousValue(openMethod);
  const renderedOpenMethod = openMethod ?? previousOpenMethod;
  const fieldStringValue = React.useMemo(() => {
    if (multiple && Array.isArray(value)) {
      return value.map(currentValue => stringifyAsValue(currentValue, itemToStringValue));
    }
    return stringifyAsValue(value, itemToStringValue);
  }, [multiple, value, itemToStringValue]);

  // In multiple mode the shared input is nameless; per-value entries are submitted via
  // `hiddenInputs`, so its value is irrelevant.
  const serializedValue = multiple ? '' : fieldStringValue;
  const controlRef = useValueAsRef(triggerElement);
  const getStringifiedValueForForm = useStableCallback(() => fieldStringValue);
  useRegisterFieldControl(controlRef, generatedId, value, getStringifiedValueForForm, !disabled, nameProp);

  // Mirror the `hasSelectedValue` store selector so the Field's filled state agrees with the
  // trigger/value placeholder semantics (a value serializing to `''` counts as empty).
  const hasSelectedValue = multiple ? Array.isArray(value) && value.length > 0 : value != null && serializedValue !== '';
  useIsoLayoutEffect(() => {
    setFilled(hasSelectedValue);
  }, [hasSelectedValue, setFilled]);
  useValueChanged(value, () => {
    clearErrors(name);
    setDirty(isSelectedValueDirty(value, validityData.initialValue, isItemEqualToValue));
    validation.change(value);
  });
  const setValue = useStableCallback((nextValue, eventDetails, toggledItem) => {
    onValueChange?.(nextValue, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }
    setValueUnwrapped(nextValue);
    if (toggledItem) {
      store.context.onItemToggle(toggledItem.value, eventDetails);
    }
  });
  const handleScrollArrowVisibility = useStableCallback(scroller => {
    const maxScrollTop = getMaxScrollTop(scroller);
    const scrollTop = normalizeScrollOffset(scroller.scrollTop, maxScrollTop);
    const shouldShowUp = scrollTop > 0;
    const shouldShowDown = scrollTop < maxScrollTop;
    store.set('scrollUpArrowVisible', shouldShowUp);
    store.set('scrollDownArrowVisible', shouldShowDown);
  });

  // `readOnly` locks the value, not the interaction: the popup can be opened and browsed so the
  // user can see the available options and which one is selected. Committing a value is blocked
  // separately in `SelectItem` and in the hidden input's autofill handler.
  const click = useClick(store, {
    enabled: !disabled,
    event: 'mousedown'
  });
  const dismiss = useDismiss(store);

  // The navigation event behind the next highlight change, reported as its reason.
  const highlightEventRef = React.useRef(undefined);
  const reportedHighlightRef = React.useRef({
    index: null,
    value: undefined
  });

  // Runs when `activeIndex` commits and when the items settle: filtering can move another item
  // into the highlighted index, so the value is compared too.
  function syncHighlight() {
    const index = store.state.activeIndex;
    const item = index === null ? undefined : listRef.current[index];
    // An item removed in this commit stays registered until the list flushes, and syncs again then.
    if (item?.isConnected === false) {
      return;
    }
    // A filterable select points its input's `aria-activedescendant` at the element.
    if (filterable) {
      store.set('highlightedItem', item ?? undefined);
    }
    const value = index === null ? undefined : valuesRef.current[index];
    const reported = reportedHighlightRef.current;
    // A hole is an index whose item hasn't registered its value yet; it syncs once it does.
    if (index !== null && value === undefined || index === reported.index && compareItemEquality(value, reported.value, isItemEqualToValue)) {
      return;
    }
    const event = highlightEventRef.current;
    highlightEventRef.current = undefined;
    reportedHighlightRef.current = {
      index,
      value
    };
    onItemHighlighted?.(value, createGenericEventDetails(getHighlightReason(event), event, {
      index: index ?? -1
    }));
  }
  useIsoLayoutEffect(() => store.context.syncHighlight(), [activeIndex, store]);
  const navigationSelectedIndex = filterable && !navigateFromSelected ? null : selectedIndex;
  const listNavigation = useListNavigation(store, {
    enabled: !disabled,
    listRef,
    activeIndex,
    selectedIndex: navigationSelectedIndex,
    disabledIndices: EMPTY_ARRAY,
    virtual: filterable,
    // A filterable select keeps DOM focus on its input. Like an ordinary select, it opens on the
    // selected option; without one, keyboard opens highlight the first option, or the last with
    // ArrowUp. The input remains part of the arrow-key loop.
    focusItemOnOpen: filterable ? keyboardOpen || navigationSelectedIndex !== null : undefined,
    loopFocus: filterable,
    allowEscape,
    resetOnPointerLeave,
    onNavigate(nextActiveIndex, event) {
      // Retain the highlight while transitioning out.
      if (nextActiveIndex === null && !open) {
        return;
      }
      if (nextActiveIndex !== store.state.activeIndex) {
        highlightEventRef.current = event?.nativeEvent;
      }
      store.set('activeIndex', nextActiveIndex);
    },
    focusItemOnHover: highlightItemOnHover
  });
  const typeahead = usePopupTypeahead(store, {
    // Typeahead on an open popup only moves the highlight, so it remains available while
    // `readOnly`. The closed-trigger variant commits a value instead, so it doesn't. In an open
    // filterable select the input owns typing, so typeahead would race the filter query.
    enabled: !disabled && (open ? !filterable : !readOnly && !multiple),
    listRef: labelsRef,
    activeIndex,
    selectedIndex,
    // Skip disabled items while matching so typeahead advances to the next selectable item
    // (a click can never select a disabled item and native `<select>` skips them too). Resolve
    // the disabled state from the element via the attribute-only `isElementDisabled` so the
    // hidden, force-mounted items used for closed-trigger typeahead aren't dropped by the
    // `elementsRef`/visibility filter that `disabledIndices` deliberately sidesteps.
    disabledIndices: index => isElementDisabled(listRef.current[index]),
    onMatch(index, event) {
      if (open) {
        if (index !== store.state.activeIndex) {
          highlightEventRef.current = event.nativeEvent;
        }
        store.set('activeIndex', index);
      } else {
        setValue(valuesRef.current[index], createChangeEventDetails(REASONS.none));
      }
    },
    onTyping(typing) {
      typingRef.current = typing;
    }
  });

  // In a filterable select the input holds real focus, so it takes the navigation's
  // reference props (`aria-activedescendant` and the key handling) and the trigger keeps only
  // the props that open the popup.
  const openTriggerProps = React.useMemo(() => {
    if (!filterable) {
      return listNavigation.reference;
    }
    if (!listNavigation.trigger) {
      return EMPTY_OBJECT;
    }
    // Focusing the trigger while the popup is open must not seed the virtual highlight.
    const {
      onFocus,
      ...rest
    } = listNavigation.trigger;
    return rest;
  }, [filterable, listNavigation.reference, listNavigation.trigger]);
  store.useSyncedValue('inputProps', filterable ? listNavigation.reference ?? EMPTY_OBJECT : EMPTY_OBJECT);

  // `Select.Trigger` applies the id itself from the store, so it's deliberately not merged here.
  const mergedTriggerProps = React.useMemo(() => mergeProps(typeahead.reference, openTriggerProps, dismiss.reference, click.reference, interactionTypeProps), [click.reference, typeahead.reference, openTriggerProps, dismiss.reference, interactionTypeProps]);
  const popupProps = React.useMemo(() => mergeProps(FOCUSABLE_POPUP_PROPS,
  // Keys typed in a filterable select's input bubble to the popup, including while it
  // animates out, when typeahead is enabled for the closed trigger.
  filterable ? EMPTY_OBJECT : typeahead.floating, listNavigation.floating, dismiss.floating), [filterable, typeahead.floating, listNavigation.floating, dismiss.floating]);
  const itemProps = listNavigation.item ?? EMPTY_OBJECT;
  const itemRoot = React.useMemo(() => ({
    props: itemProps,
    multiple,
    disabled,
    readOnly,
    isItemEqualToValue
  }), [itemProps, multiple, disabled, readOnly, isItemEqualToValue]);
  store.useContextCallback('isItemEqualToValue', isItemEqualToValue);
  store.useContextCallback('setValue', setValue);
  store.useContextCallback('handleScrollArrowVisibility', handleScrollArrowVisibility);
  store.useContextCallback('syncHighlight', syncHighlight);

  // The prop bags must be in the store before the parts render. `useSyncedValues` writes in a
  // layout effect, after all descendants have rendered.
  useOnFirstRender(() => {
    store.update({
      popupProps,
      activeTriggerProps: mergedTriggerProps,
      itemRoot
    });
  });
  store.useSyncedValues({
    id: generatedId,
    modal,
    selectionMode: multiple ? 'multiple' : 'single',
    disabled,
    readOnly,
    required,
    highlightItemOnHover,
    selectedValue: value,
    popupProps,
    activeTriggerProps: mergedTriggerProps,
    itemRoot,
    items,
    itemToStringLabel,
    itemToStringValue,
    isItemEqualToValue,
    openMethod: renderedOpenMethod
  });
  const ref = useMergedRefs(inputRef, validation.inputRef);
  const hiddenInputName = multiple ? undefined : name;
  const hiddenInputs = React.useMemo(() => {
    if (!multiple || !Array.isArray(fieldStringValue) || !name) {
      return null;
    }
    return fieldStringValue.map(v => /*#__PURE__*/_jsx("input", {
      type: "hidden",
      form: form,
      name: name,
      value: v,
      disabled: disabled
    }, v));
  }, [multiple, fieldStringValue, form, name, disabled]);
  const selection = React.useMemo(() => ({
    value,
    multiple
  }), [value, multiple]);
  return /*#__PURE__*/_jsxs(SelectRootContext.Provider, {
    value: store,
    children: [/*#__PURE__*/_jsx(SelectSelectionContext.Provider, {
      value: selection,
      children: /*#__PURE__*/_jsx(SelectDisabledContext.Provider, {
        value: disabled,
        children: children
      })
    }), /*#__PURE__*/_jsx("input", {
      ...validation.getValidationProps(disabled, {
        onFocus() {
          // Move focus to the trigger element when the hidden input is focused.
          store.state.triggerElement?.focus({
            // Supported in Chrome from 144 (January 2026)
            focusVisible: true
          });
        },
        // Handle browser autofill.
        onChange(event) {
          // Workaround for https://github.com/react/react/issues/9023
          if (event.nativeEvent.defaultPrevented || disabled || readOnly) {
            return;
          }
          const nextValue = event.currentTarget.value;
          const details = createChangeEventDetails(REASONS.none, event.nativeEvent);
          function handleChange() {
            if (multiple) {
              // Browser autofill only writes a single scalar value.
              return;
            }

            // Preserve the original serialized matching, then fall back to rendered text,
            // which browsers can autofill for primitive values like
            // `value="US">United States`.
            const nextValueLower = nextValue.toLowerCase();
            let matchingIndex = valuesRef.current.findIndex(candidate => stringifyAsValue(candidate, itemToStringValue).toLowerCase() === nextValueLower || stringifyAsLabel(candidate, itemToStringLabel).toLowerCase() === nextValueLower);
            if (matchingIndex === -1) {
              matchingIndex = valuesRef.current.findIndex((_, index) => labelsRef.current[index]?.toLowerCase() === nextValueLower);
            }
            const matchingValue = valuesRef.current[matchingIndex];
            if (matchingValue != null) {
              // `setValue` may be canceled by `onValueChange`; rely on `useValueChanged` to
              // mark the field dirty and run validation only when the value actually changes.
              setValue(matchingValue, details);
            }
          }
          store.set('forceMounted', true);
          queueMicrotask(handleChange);
        }
      }),
      id: generatedId && hiddenInputName == null ? `${generatedId}-hidden-input` : undefined,
      form: form,
      name: hiddenInputName,
      type: getHiddenInputType(setValidityData !== NOOP, name, autoComplete, required, inputRef),
      autoComplete: autoComplete,
      value: serializedValue,
      disabled: disabled,
      required: required && !(multiple && hasSelectedValue),
      readOnly: readOnly,
      ref: ref,
      style: name ? visuallyHiddenInput : visuallyHiddenInputPinned,
      onInvalid: handleHiddenInputInvalid,
      tabIndex: -1,
      "aria-hidden": true,
      suppressHydrationWarning: true
    }), hiddenInputs]
  });
}

/**
 * Groups all parts of the select.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export function SelectRoot(props) {
  const filter = React.useContext(SelectFilterProviderContext);
  if (filter === null) {
    return /*#__PURE__*/_jsx(SelectRootInternal, {
      ...props
    });
  }

  // Kept apart from the root's props, where the query's `value` would clash.
  return /*#__PURE__*/_jsx(filter.Root, {
    ...props,
    filterOptions: filter.options
  });
}