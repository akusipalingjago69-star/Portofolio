"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectRoot = SelectRoot;
exports.SelectRootInternal = SelectRootInternal;
var React = _interopRequireWildcard(require("react"));
var _visuallyHidden = require("@base-ui/utils/visuallyHidden");
var _useMergedRefs = require("@base-ui/utils/useMergedRefs");
var _useOnFirstRender = require("@base-ui/utils/useOnFirstRender");
var _usePreviousValue = require("@base-ui/utils/usePreviousValue");
var _isElementDisabled = require("@base-ui/utils/isElementDisabled");
var _useControlled = require("@base-ui/utils/useControlled");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useValueAsRef = require("@base-ui/utils/useValueAsRef");
var _empty = require("@base-ui/utils/empty");
var _useClick = require("../../utils/popups/interactions/useClick");
var _useDismiss = require("../../utils/popups/interactions/useDismiss");
var _useListNavigation = require("../../utils/popups/interactions/useListNavigation");
var _usePopupTypeahead = require("../../utils/popups/interactions/usePopupTypeahead");
var _SelectRootContext = require("./SelectRootContext");
var _FieldRootContext = require("../../internals/field-root-context/FieldRootContext");
var _useRegisterFieldControl = require("../../internals/field-register-control/useRegisterFieldControl");
var _useLabelableId = require("../../internals/labelable-provider/useLabelableId");
var _store = require("../store");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _getHighlightReason = require("../../utils/getHighlightReason");
var _reasons = require("../../internals/reasons");
var _popupStoreUtils = require("../../utils/popups/popupStoreUtils");
var _FormContext = require("../../internals/form-context/FormContext");
var _resolveValueLabel = require("../../internals/resolveValueLabel");
var _itemEquality = require("../../internals/itemEquality");
var _useValueChanged = require("../../internals/useValueChanged");
var _useOpenInteractionType = require("../../utils/popups/interactions/useOpenInteractionType");
var _scrollEdges = require("../../utils/scrollEdges");
var _utils = require("../popup/utils");
var _mergeProps = require("../../merge-props");
var _noop = require("../../internals/noop");
var _getHiddenInputType = require("../../internals/getHiddenInputType");
var _popupRoot = require("../../utils/popups/popupRoot");
var _store2 = require("../../utils/popups/store");
var _handleHiddenInputInvalid = require("../../internals/handleHiddenInputInvalid");
var _SelectFilterProviderContext = require("../filter-provider/SelectFilterProviderContext");
var _jsxRuntime = require("react/jsx-runtime");
/** Set by the filter root, which keeps real focus on its input inside the popup. */

function SelectRootInternal(props) {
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
    isItemEqualToValue = _itemEquality.defaultItemEquality,
    highlightItemOnHover = true,
    onItemHighlighted,
    children,
    filterable = false,
    allowEscape,
    resetOnPointerLeave
  } = props;
  const {
    clearErrors
  } = (0, _FormContext.useFormContext)();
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
  } = (0, _FieldRootContext.useFieldRootContext)();
  const generatedId = (0, _useLabelableId.useLabelableId)({
    id
  });
  const disabled = fieldDisabled || disabledProp;
  const name = fieldName ?? nameProp;
  const [value, setValueUnwrapped] = (0, _useControlled.useControlled)({
    controlled: valueProp,
    default: multiple ? defaultValue ?? _empty.EMPTY_ARRAY : defaultValue,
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
  const itemTextRefsRef = React.useRef(_empty.EMPTY_ARRAY);
  const selectionRef = React.useRef({
    allowSelectedMouseUp: false,
    allowUnselectedMouseUp: false,
    dragY: 0
  });
  const alignItemWithTriggerActiveRef = React.useRef(false);
  const initialValueRef = React.useRef(value);

  // Calls `onOpenChange` for every open change that isn't ignored, then applies the select's own
  // handling of an accepted change before the store commits it.
  const handleOpenChange = (0, _useStableCallback.useStableCallback)((nextOpen, eventDetails) => {
    onOpenChange?.(nextOpen, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }
    if (!nextOpen && (eventDetails.reason === _reasons.REASONS.focusOut || eventDetails.reason === _reasons.REASONS.outsidePress)) {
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
  } = (0, _popupRoot.useSingleAnchorPopupRoot)({
    open: openProp,
    defaultOpen,
    onOpenChange: handleOpenChange,
    onOpenChangeComplete,
    actionsRef
  }, (initialState, defaultPopupId) => new _store.SelectStore({
    ...(0, _store2.createInitialPopupStoreState)(defaultPopupId),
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
      props: _empty.EMPTY_OBJECT,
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
    inputProps: _empty.EMPTY_OBJECT,
    highlightedItem: undefined,
    itemValues: _empty.EMPTY_ARRAY,
    selectionAnchor: value
  }, {
    ...(0, _store2.createPopupStoreContext)(),
    isItemEqualToValue,
    setValue: _noop.NOOP,
    onItemToggle: _noop.NOOP,
    handleScrollArrowVisibility: _noop.NOOP,
    syncHighlight: _noop.NOOP,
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
  }, _store.selectors));
  const {
    openMethod,
    triggerProps: interactionTypeProps
  } = (0, _useOpenInteractionType.useOpenInteractionType)(open);
  const activeIndex = store.useState('activeIndex');
  const selectedIndex = store.useState('selectedIndex');
  const keyboardOpen = store.useState('keyboardOpen');
  const navigateFromSelected = store.useState('navigateFromSelected');
  const triggerElement = store.useState('triggerElement');
  const previousOpenMethod = (0, _usePreviousValue.usePreviousValue)(openMethod);
  const renderedOpenMethod = openMethod ?? previousOpenMethod;
  const fieldStringValue = React.useMemo(() => {
    if (multiple && Array.isArray(value)) {
      return value.map(currentValue => (0, _resolveValueLabel.stringifyAsValue)(currentValue, itemToStringValue));
    }
    return (0, _resolveValueLabel.stringifyAsValue)(value, itemToStringValue);
  }, [multiple, value, itemToStringValue]);

  // In multiple mode the shared input is nameless; per-value entries are submitted via
  // `hiddenInputs`, so its value is irrelevant.
  const serializedValue = multiple ? '' : fieldStringValue;
  const controlRef = (0, _useValueAsRef.useValueAsRef)(triggerElement);
  const getStringifiedValueForForm = (0, _useStableCallback.useStableCallback)(() => fieldStringValue);
  (0, _useRegisterFieldControl.useRegisterFieldControl)(controlRef, generatedId, value, getStringifiedValueForForm, !disabled, nameProp);

  // Mirror the `hasSelectedValue` store selector so the Field's filled state agrees with the
  // trigger/value placeholder semantics (a value serializing to `''` counts as empty).
  const hasSelectedValue = multiple ? Array.isArray(value) && value.length > 0 : value != null && serializedValue !== '';
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    setFilled(hasSelectedValue);
  }, [hasSelectedValue, setFilled]);
  (0, _useValueChanged.useValueChanged)(value, () => {
    clearErrors(name);
    setDirty((0, _itemEquality.isSelectedValueDirty)(value, validityData.initialValue, isItemEqualToValue));
    validation.change(value);
  });
  const setValue = (0, _useStableCallback.useStableCallback)((nextValue, eventDetails, toggledItem) => {
    onValueChange?.(nextValue, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }
    setValueUnwrapped(nextValue);
    if (toggledItem) {
      store.context.onItemToggle(toggledItem.value, eventDetails);
    }
  });
  const handleScrollArrowVisibility = (0, _useStableCallback.useStableCallback)(scroller => {
    const maxScrollTop = (0, _utils.getMaxScrollTop)(scroller);
    const scrollTop = (0, _scrollEdges.normalizeScrollOffset)(scroller.scrollTop, maxScrollTop);
    const shouldShowUp = scrollTop > 0;
    const shouldShowDown = scrollTop < maxScrollTop;
    store.set('scrollUpArrowVisible', shouldShowUp);
    store.set('scrollDownArrowVisible', shouldShowDown);
  });

  // `readOnly` locks the value, not the interaction: the popup can be opened and browsed so the
  // user can see the available options and which one is selected. Committing a value is blocked
  // separately in `SelectItem` and in the hidden input's autofill handler.
  const click = (0, _useClick.useClick)(store, {
    enabled: !disabled,
    event: 'mousedown'
  });
  const dismiss = (0, _useDismiss.useDismiss)(store);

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
    if (index !== null && value === undefined || index === reported.index && (0, _itemEquality.compareItemEquality)(value, reported.value, isItemEqualToValue)) {
      return;
    }
    const event = highlightEventRef.current;
    highlightEventRef.current = undefined;
    reportedHighlightRef.current = {
      index,
      value
    };
    onItemHighlighted?.(value, (0, _createBaseUIEventDetails.createGenericEventDetails)((0, _getHighlightReason.getHighlightReason)(event), event, {
      index: index ?? -1
    }));
  }
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => store.context.syncHighlight(), [activeIndex, store]);
  const navigationSelectedIndex = filterable && !navigateFromSelected ? null : selectedIndex;
  const listNavigation = (0, _useListNavigation.useListNavigation)(store, {
    enabled: !disabled,
    listRef,
    activeIndex,
    selectedIndex: navigationSelectedIndex,
    disabledIndices: _empty.EMPTY_ARRAY,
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
  const typeahead = (0, _usePopupTypeahead.usePopupTypeahead)(store, {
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
    disabledIndices: index => (0, _isElementDisabled.isElementDisabled)(listRef.current[index]),
    onMatch(index, event) {
      if (open) {
        if (index !== store.state.activeIndex) {
          highlightEventRef.current = event.nativeEvent;
        }
        store.set('activeIndex', index);
      } else {
        setValue(valuesRef.current[index], (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.none));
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
      return _empty.EMPTY_OBJECT;
    }
    // Focusing the trigger while the popup is open must not seed the virtual highlight.
    const {
      onFocus,
      ...rest
    } = listNavigation.trigger;
    return rest;
  }, [filterable, listNavigation.reference, listNavigation.trigger]);
  store.useSyncedValue('inputProps', filterable ? listNavigation.reference ?? _empty.EMPTY_OBJECT : _empty.EMPTY_OBJECT);

  // `Select.Trigger` applies the id itself from the store, so it's deliberately not merged here.
  const mergedTriggerProps = React.useMemo(() => (0, _mergeProps.mergeProps)(typeahead.reference, openTriggerProps, dismiss.reference, click.reference, interactionTypeProps), [click.reference, typeahead.reference, openTriggerProps, dismiss.reference, interactionTypeProps]);
  const popupProps = React.useMemo(() => (0, _mergeProps.mergeProps)(_popupStoreUtils.FOCUSABLE_POPUP_PROPS,
  // Keys typed in a filterable select's input bubble to the popup, including while it
  // animates out, when typeahead is enabled for the closed trigger.
  filterable ? _empty.EMPTY_OBJECT : typeahead.floating, listNavigation.floating, dismiss.floating), [filterable, typeahead.floating, listNavigation.floating, dismiss.floating]);
  const itemProps = listNavigation.item ?? _empty.EMPTY_OBJECT;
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
  (0, _useOnFirstRender.useOnFirstRender)(() => {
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
  const ref = (0, _useMergedRefs.useMergedRefs)(inputRef, validation.inputRef);
  const hiddenInputName = multiple ? undefined : name;
  const hiddenInputs = React.useMemo(() => {
    if (!multiple || !Array.isArray(fieldStringValue) || !name) {
      return null;
    }
    return fieldStringValue.map(v => /*#__PURE__*/(0, _jsxRuntime.jsx)("input", {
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
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(_SelectRootContext.SelectRootContext.Provider, {
    value: store,
    children: [/*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectRootContext.SelectSelectionContext.Provider, {
      value: selection,
      children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectRootContext.SelectDisabledContext.Provider, {
        value: disabled,
        children: children
      })
    }), /*#__PURE__*/(0, _jsxRuntime.jsx)("input", {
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
          const details = (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.none, event.nativeEvent);
          function handleChange() {
            if (multiple) {
              // Browser autofill only writes a single scalar value.
              return;
            }

            // Preserve the original serialized matching, then fall back to rendered text,
            // which browsers can autofill for primitive values like
            // `value="US">United States`.
            const nextValueLower = nextValue.toLowerCase();
            let matchingIndex = valuesRef.current.findIndex(candidate => (0, _resolveValueLabel.stringifyAsValue)(candidate, itemToStringValue).toLowerCase() === nextValueLower || (0, _resolveValueLabel.stringifyAsLabel)(candidate, itemToStringLabel).toLowerCase() === nextValueLower);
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
      type: (0, _getHiddenInputType.getHiddenInputType)(setValidityData !== _noop.NOOP, name, autoComplete, required, inputRef),
      autoComplete: autoComplete,
      value: serializedValue,
      disabled: disabled,
      required: required && !(multiple && hasSelectedValue),
      readOnly: readOnly,
      ref: ref,
      style: name ? _visuallyHidden.visuallyHiddenInput : _visuallyHidden.visuallyHiddenInputPinned,
      onInvalid: _handleHiddenInputInvalid.handleHiddenInputInvalid,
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
function SelectRoot(props) {
  const filter = React.useContext(_SelectFilterProviderContext.SelectFilterProviderContext);
  if (filter === null) {
    return /*#__PURE__*/(0, _jsxRuntime.jsx)(SelectRootInternal, {
      ...props
    });
  }

  // Kept apart from the root's props, where the query's `value` would clash.
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(filter.Root, {
    ...props,
    filterOptions: filter.options
  });
}