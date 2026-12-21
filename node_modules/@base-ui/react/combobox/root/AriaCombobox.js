"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.AriaCombobox = AriaCombobox;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
var _useControlled = require("@base-ui/utils/useControlled");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useOnFirstRender = require("@base-ui/utils/useOnFirstRender");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useMergedRefs = require("@base-ui/utils/useMergedRefs");
var _useValueAsRef = require("@base-ui/utils/useValueAsRef");
var _visuallyHidden = require("@base-ui/utils/visuallyHidden");
var _useRefWithInit = require("@base-ui/utils/useRefWithInit");
var _empty = require("@base-ui/utils/empty");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _dom = require("@floating-ui/utils/dom");
var _reactDom = require("@floating-ui/react-dom");
var _useDismiss = require("../../utils/popups/interactions/useDismiss");
var _popupRoot = require("../../utils/popups/popupRoot");
var _store = require("../../utils/popups/store");
var _useListNavigation = require("../../utils/popups/interactions/useListNavigation");
var _useClick = require("../../utils/popups/interactions/useClick");
var _gridNavigation = require("../../utils/popups/interactions/gridNavigation");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _getHighlightReason = require("../../utils/getHighlightReason");
var _ComboboxRootContext = require("./ComboboxRootContext");
var _store2 = require("../store");
var _popupStoreUtils = require("../../utils/popups/popupStoreUtils");
var _FieldRootContext = require("../../internals/field-root-context/FieldRootContext");
var _useRegisterFieldControl = require("../../internals/field-register-control/useRegisterFieldControl");
var _FormContext = require("../../internals/form-context/FormContext");
var _useLabelableId = require("../../internals/labelable-provider/useLabelableId");
var _utils = require("./utils");
var _useFilter = require("./utils/useFilter");
var _useOpenInteractionType = require("../../utils/popups/interactions/useOpenInteractionType");
var _scrollable = require("../../utils/scrollable");
var _useValueChanged = require("../../internals/useValueChanged");
var _noop = require("../../internals/noop");
var _getHiddenInputType = require("../../internals/getHiddenInputType");
var _mergeProps = require("../../merge-props");
var _resolveValueLabel = require("../../internals/resolveValueLabel");
var _itemEquality = require("../../internals/itemEquality");
var _DirectionContext = require("../../internals/direction-context/DirectionContext");
var _handleHiddenInputInvalid = require("../../internals/handleHiddenInputInvalid");
var _itemCollection = require("../items/itemCollection");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * @internal
 */

function AriaCombobox(props) {
  const {
    id: idProp,
    onOpenChangeComplete: onOpenChangeCompleteProp,
    defaultSelectedValue = null,
    selectedValue: selectedValueProp,
    onSelectedValueChange,
    defaultInputValue,
    inputValue: inputValueProp,
    open: openProp,
    defaultOpen = false,
    selectionMode,
    name: nameProp,
    form,
    disabled: disabledProp = false,
    readOnly = false,
    required = false,
    inputRef: inputRefProp,
    grid = false,
    items: itemsProp,
    filteredItems: filteredItemsProp,
    filter: filterProp,
    filterQuery: filterQueryProp,
    openOnInputClick = true,
    autoHighlight = false,
    keepHighlight = false,
    highlightItemOnHover = true,
    loopFocus = true,
    itemToStringLabel: itemToStringLabelProp,
    itemToStringValue,
    isItemEqualToValue = _itemEquality.defaultItemEquality,
    virtualized = false,
    inline: inlineProp = false,
    fillInputOnItemPress = true,
    modal = false,
    limit = -1,
    autoComplete = 'list',
    formAutoComplete,
    locale,
    submitOnItemClick = false
  } = props;
  const {
    clearErrors
  } = (0, _FormContext.useFormContext)();
  const {
    setDirty,
    validityData,
    setFilled,
    name: fieldName,
    disabled: fieldDisabled,
    setTouched,
    setFocused,
    validationMode,
    validation,
    setValidityData
  } = (0, _FieldRootContext.useFieldRootContext)();
  const direction = (0, _DirectionContext.useDirection)();
  const id = (0, _useLabelableId.useLabelableId)({
    id: idProp
  });
  const collatorFilter = (0, _useFilter.useCoreFilter)({
    locale
  });

  // Plain items are arrays; normalized `createItems()` collections are objects.
  const collection = Array.isArray(itemsProp) ? null : itemsProp;
  if (collection && typeof collection.label !== 'function') {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(100, "the `items` prop received an object that is not a collection, so its items cannot be read. Pass an array of items, an array of groups with items, or the result of `createItems()`. See https://base-ui.com/react/components/combobox#createitems") : (0, _formatErrorMessage2.default)(100));
  }
  const items = collection ? collection.data : itemsProp;
  const itemToValue = collection?.value;

  // A projected collection's items live in the source domain, not the selection-value domain the
  // store matches against, so they are withheld from the store.
  const storeItems = itemToValue ? undefined : items;

  // The externally filtered items projected to their selection values, with a lookup back to the
  // source items. Declared before `itemToStringLabel`, which resolves labels from it on the
  // first render (initial input value).
  const externalWindow = React.useMemo(() => {
    if (!filteredItemsProp || !itemToValue) {
      return undefined;
    }
    const flat = (0, _resolveValueLabel.flattenLeafItems)(filteredItemsProp);
    const values = flat.map(itemToValue);
    let valueToItem;
    return {
      values,
      findItem(itemValue, isEqual) {
        if (!valueToItem) {
          valueToItem = new Map();
          for (let i = 0; i < values.length; i += 1) {
            if (!valueToItem.has(values[i])) {
              valueToItem.set(values[i], flat[i]);
            }
          }
        }
        return (0, _itemCollection.findCollectionItem)(valueToItem, itemValue, isEqual);
      }
    };
  }, [filteredItemsProp, itemToValue]);

  // Labels selection values from current props only: collection data first, then the current
  // external window, then the prop. Nothing from a past window is remembered — keeping a value
  // resolvable over time means keeping its item in the collection's data.
  const itemToStringLabel = React.useMemo(() => {
    if (!collection) {
      return itemToStringLabelProp;
    }
    return itemValue => {
      return collection.label(itemValue, isItemEqualToValue, unresolvedValue => {
        const externalItem = externalWindow?.findItem(unresolvedValue, isItemEqualToValue);
        if (externalItem != null) {
          return collection.itemLabel(externalItem);
        }
        return (0, _resolveValueLabel.stringifyAsLabel)(unresolvedValue, itemToStringLabelProp);
      });
    };
  }, [collection, itemToStringLabelProp, externalWindow, isItemEqualToValue]);
  const filterItemToString = React.useMemo(() => {
    if (!collection) {
      return itemToStringLabelProp;
    }
    return Object.assign(item => collection.itemLabel(item), {
      selected: value => (0, _resolveValueLabel.stringifyAsLabel)(value, itemToStringLabel)
    });
  }, [collection, itemToStringLabel, itemToStringLabelProp]);
  function stringifyValueLabel(item) {
    return (0, _resolveValueLabel.stringifyAsLabel)(item, itemToStringLabel);
  }
  const [queryChangedAfterOpen, setQueryChangedAfterOpen] = React.useState(false);
  const [closeQuery, setCloseQuery] = React.useState(null);
  const previousCloseQueryRef = React.useRef(closeQuery);
  const listRef = React.useRef([]);
  const labelsRef = React.useRef([]);
  const popupRef = React.useRef(null);
  const inputRef = React.useRef(null);
  const hiddenInputElementRef = React.useRef(null);
  const startDismissRef = React.useRef(null);
  const endDismissRef = React.useRef(null);
  const emptyRef = React.useRef(null);
  const hadInputClearRef = React.useRef(false);
  const chipsContainerRef = React.useRef(null);
  const clearRef = React.useRef(null);
  const selectionEventRef = React.useRef(null);
  const lastHighlight = (0, _useRefWithInit.useRefWithInit)(() => ({
    index: -1,
    query: null
  })).current;
  const pendingQueryHighlightRef = React.useRef(null);

  /**
   * Contains the currently visible list of item values post-filtering.
   */
  const valuesRef = React.useRef([]);
  /**
   * The item element that received the last `pointerdown`, used to detect whether a
   * `mouseup` on an item belongs to a drag-select gesture that started elsewhere.
   */
  const pointerDownItemRef = React.useRef(null);
  const disabled = fieldDisabled || disabledProp;
  const name = fieldName ?? nameProp;
  const multiple = selectionMode === 'multiple';
  const single = selectionMode === 'single';
  const hasInputValue = inputValueProp !== undefined || defaultInputValue !== undefined;
  const hasItems = items !== undefined;
  const hasFilteredItemsProp = filteredItemsProp !== undefined;
  const hasItemData = hasItems || hasFilteredItemsProp;
  let autoHighlightMode;
  if (autoHighlight === 'always') {
    autoHighlightMode = 'always';
  } else {
    autoHighlightMode = autoHighlight ? 'input-change' : false;
  }
  const [selectedValue, setSelectedValueUnwrapped] = (0, _useControlled.useControlled)({
    controlled: selectedValueProp,
    default: multiple ? defaultSelectedValue ?? _empty.EMPTY_ARRAY : defaultSelectedValue,
    name: 'Combobox',
    state: 'selectedValue'
  });
  const filter = React.useMemo(() => {
    if (filterProp === null) {
      return () => true;
    }
    if (filterProp !== undefined) {
      return filterProp;
    }
    // `shouldBypassFiltering` already empties the query whenever a single selection's label
    // matches it exactly, so the filter never needs a selection-aware variant here.
    return (0, _utils.createCollatorItemFilter)(collatorFilter, filterItemToString);
  }, [filterProp, collatorFilter, filterItemToString]);

  // If neither inputValue nor defaultInputValue are provided, derive it from the
  // selected value for single mode so the input reflects the selection on mount.
  const initialDefaultInputValue = (0, _useRefWithInit.useRefWithInit)(() => {
    if (hasInputValue) {
      return defaultInputValue ?? '';
    }
    if (single) {
      return stringifyValueLabel(selectedValue);
    }
    return '';
  }).current;
  const [inputValue, setInputValueUnwrapped] = (0, _useControlled.useControlled)({
    controlled: inputValueProp,
    default: initialDefaultInputValue,
    name: 'Combobox',
    state: 'inputValue'
  });

  // Root values the store holds as they are, both in its initial state and on every sync.
  const rootValues = {
    id,
    selectedValue,
    items: storeItems,
    inline: inlineProp,
    selectionMode,
    name,
    form,
    disabled,
    readOnly,
    required,
    grid,
    virtualized,
    openOnInputClick,
    itemToStringLabel,
    modal,
    autoHighlight: autoHighlightMode,
    isItemEqualToValue,
    submitOnItemClick,
    hasInputValue
  };

  // Support composing the Dialog component around an inline combobox: its transitions wait for
  // the dialog's animations. The Root hook runs before `resolvedPopupRef` below can be computed, so
  // the transitions read the element through this ref, which a layout effect points at it.
  const animatedPopupRef = (0, _useRefWithInit.useRefWithInit)(() => ({
    target: popupRef,
    get current() {
      return this.target.current;
    }
  })).current;
  const {
    store,
    open,
    transitionStatus
  } = (0, _popupRoot.useSingleAnchorPopupRoot)({
    open: openProp,
    defaultOpen,
    // `handleOpenChange` calls `props.onOpenChange` with the Root's own handling around it.
    onOpenChange: (nextOpen, eventDetails) =>
    // eslint-disable-next-line @typescript-eslint/no-use-before-define
    handleOpenChange(nextOpen, eventDetails),
    onOpenChangeComplete: onOpenChangeCompleteProp,
    actionsRef: props.actionsRef
  }, (initialState, defaultPopupId) => new _store2.ComboboxStore({
    ...(0, _store.createInitialPopupStoreState)(defaultPopupId),
    ...initialState,
    ...rootValues,
    labelId: undefined,
    forceMounted: false,
    activeIndex: null,
    selectedIndex: null,
    listProps: {},
    inputProps: {},
    itemRoot: {
      props: _empty.EMPTY_OBJECT,
      id,
      selectionMode,
      disabled,
      readOnly,
      isItemEqualToValue
    },
    listElement: null,
    popupElementId: undefined,
    triggerElement: null,
    inputElement: null,
    inputGroupElement: null,
    popupSide: null,
    openMethod: null,
    inputInsidePopup: true,
    // Avoid duplicate names in the server HTML. Popup inputs aren't rendered
    // until after hydration, so the hidden input takes over then if needed.
    inputOwnsFormValue: selectionMode === 'none',
    instantType: undefined,
    adaptiveOrigin: undefined
  }, {
    ...(0, _store.createPopupStoreContext)(),
    // Placeholder callbacks replaced on first render
    handleUnmount: _noop.NOOP,
    setInputValue: _noop.NOOP,
    setSelectedValue: _noop.NOOP,
    setIndices: _noop.NOOP,
    handleSelection: _noop.NOOP,
    forceMount: _noop.NOOP,
    requestSubmit: _noop.NOOP,
    listRef,
    labelsRef,
    popupRef,
    emptyRef,
    inputRef,
    startDismissRef,
    endDismissRef,
    chipsContainerRef,
    clearRef,
    valuesRef,
    pointerDownItemRef,
    selectionEventRef
  }, _store2.selectors), animatedPopupRef);
  const isGrouped = (0, _resolveValueLabel.isGroupedItems)(items);
  const query = !open && closeQuery !== null ? closeQuery : String(inputValue).trim();
  const selectedLabelString = single ? stringifyValueLabel(selectedValue) : '';
  const shouldBypassFiltering = single && !queryChangedAfterOpen && query !== '' && (0, _utils.matchesSelectedLabel)(collatorFilter, selectedLabelString, query);
  const inputQuery = filterQueryProp ?? query;
  const filterQuery = shouldBypassFiltering ? '' : inputQuery;
  const shouldIgnoreExternalFiltering = hasItems && hasFilteredItemsProp && shouldBypassFiltering && (!collection || collection.hasValue(selectedValue, isItemEqualToValue));
  const flatItems = React.useMemo(() => items ? (0, _resolveValueLabel.flattenLeafItems)(items) : _empty.EMPTY_ARRAY, [items]);
  const filteredItems = React.useMemo(() => {
    if (filteredItemsProp && !shouldIgnoreExternalFiltering) {
      return filteredItemsProp;
    }
    if (!items) {
      return _empty.EMPTY_ARRAY;
    }
    if (isGrouped) {
      const groupedItems = items;
      const resultingGroups = [];
      let currentCount = 0;
      for (const group of groupedItems) {
        if (limit > -1 && currentCount >= limit) {
          break;
        }
        const remainingLimit = limit > -1 ? limit - currentCount : Infinity;
        const itemsToTake = filterQuery === '' ? group.items.slice(0, remainingLimit) : [];
        if (filterQuery !== '') {
          for (const item of group.items) {
            if (itemsToTake.length >= remainingLimit) {
              break;
            }
            if (filter(item, filterQuery, filterItemToString)) {
              itemsToTake.push(item);
            }
          }
        }
        if (itemsToTake.length > 0) {
          const newGroup = {
            ...group,
            items: itemsToTake
          };
          resultingGroups.push(newGroup);
          currentCount += itemsToTake.length;
        }
      }
      return resultingGroups;
    }
    if (filterQuery === '') {
      return limit > -1 ? flatItems.slice(0, limit) :
      // The cast here is done as `flatItems` is readonly.
      // valuesRef.current, a mutable ref, can be set to `flatFilteredValues`, which may
      // reference this exact readonly value, creating a mutation risk.
      // However, <Combobox.Item> can never mutate this value as the mutating effect
      // bails early when `items` is provided, and this is only ever returned
      // when `items` is provided due to the early return at the top of this hook.
      flatItems;
    }
    const limitedItems = [];
    for (const item of flatItems) {
      if (limit > -1 && limitedItems.length >= limit) {
        break;
      }
      if (filter(item, filterQuery, filterItemToString)) {
        limitedItems.push(item);
      }
    }
    return limitedItems;
  }, [filteredItemsProp, shouldIgnoreExternalFiltering, items, isGrouped, filterQuery, limit, filter, filterItemToString, flatItems]);

  /**
   * The filtered items flattened across groups and projected to their selection values.
   */
  const flatFilteredValues = React.useMemo(() => {
    if (externalWindow && filteredItems === filteredItemsProp) {
      return externalWindow.values;
    }
    // Explicit type argument: inferring it from a union of both shapes resolves `Item` to
    // `Group<Item>`, which tsc rejects and tsgo does not.
    const flat = (0, _resolveValueLabel.flattenLeafItems)(filteredItems);
    return itemToValue ? flat.map(item => itemToValue(item)) : flat;
  }, [filteredItems, filteredItemsProp, externalWindow, itemToValue]);
  (0, _useOnFirstRender.useOnFirstRender)(() => {
    // An inline list open on the first render never gets a closed pass of the closed-state
    // sync effect below, and `items`-prop lists don't self-register their index the way
    // individually rendered `<Combobox.Item>`s do, so the selected item was never highlighted.
    // Seeding the index here lets list navigation highlight and scroll to the selection on
    // mount. Computed once, so a selection or list that resolves after mount doesn't move an
    // existing highlight or scroll the list away.
    if (inlineProp && open && hasItems && selectionMode !== 'none') {
      store.set('selectedIndex', (0, _itemEquality.findSelectionIndex)(flatFilteredValues, selectedValue, isItemEqualToValue, multiple));
    }
  });
  const fieldRawValue = selectionMode === 'none' ? inputValue : selectedValue;
  const fieldStringValue = React.useMemo(() => {
    if (selectionMode === 'none') {
      return fieldRawValue;
    }
    if (Array.isArray(selectedValue)) {
      return selectedValue.map(value => (0, _resolveValueLabel.stringifyAsValue)(value, itemToStringValue));
    }
    return (0, _resolveValueLabel.stringifyAsValue)(selectedValue, itemToStringValue);
  }, [fieldRawValue, itemToStringValue, selectionMode, selectedValue]);
  const activeIndex = store.useState('activeIndex');
  const selectedIndex = store.useState('selectedIndex');
  const positionerElement = store.useState('positionerElement');
  const listElement = store.useState('listElement');
  const triggerElement = store.useState('triggerElement');
  const inputElement = store.useState('inputElement');
  const inputGroupElement = store.useState('inputGroupElement');
  const inline = store.useState('inline');
  const inputInsidePopup = store.useState('inputInsidePopup');
  const inputOwnsFormValue = store.useState('inputOwnsFormValue');
  const inputTracksSelection = single && !hasInputValue && !inputInsidePopup;
  const syncLabelOnItemsChange = inputTracksSelection && !queryChangedAfterOpen;
  // An items refresh can also replace an uncontrolled input's text with the new selected label.
  const navigationQuery = syncLabelOnItemsChange ? selectedLabelString : inputQuery;
  const listQuery = hasItemData && (open || inline) ? navigationQuery : null;
  const inputMatchesSelectedValue = single && !inputInsidePopup && inputValue === selectedLabelString;
  const triggerRef = (0, _useValueAsRef.useValueAsRef)(triggerElement);
  const {
    openMethod,
    triggerProps
  } = (0, _useOpenInteractionType.useOpenInteractionType)(open);
  const getStringifiedValueForForm = (0, _useStableCallback.useStableCallback)(() => fieldStringValue);
  (0, _useRegisterFieldControl.useRegisterFieldControl)(inputInsidePopup ? triggerRef : inputRef, id, fieldRawValue, getStringifiedValueForForm, !disabled, nameProp);
  const forceMount = (0, _useStableCallback.useStableCallback)(() => {
    if (items) {
      // Ensure typeahead works on a closed list.
      labelsRef.current = flatFilteredValues.map(stringifyValueLabel);
    } else {
      store.set('forceMounted', true);
    }
  });

  /**
   * Emits `onItemHighlighted` for the item at `index`, or clears the highlight when `index` is `-1`
   * (a no-op if nothing was highlighted). Omit `type` when reindexing to preserve the
   * navigation choice; highlights without an event are reported as `none`.
   */
  function emitHighlight(value, index, type, event) {
    if (index === -1 && lastHighlight.index === -1) {
      return;
    }
    lastHighlight.value = value;
    lastHighlight.index = index;
    if (type !== undefined) {
      lastHighlight.pointer = type === _reasons.REASONS.pointer;
      lastHighlight.query = index === -1 || type === _reasons.REASONS.none ? null : listQuery;
      lastHighlight.selection = selectedValue;
    }
    const reason = event && type ? type : _reasons.REASONS.none;
    const onInlineHighlight = lastHighlight.pointer ? undefined : props.onInlineHighlight;
    props.onItemHighlighted?.(value, (0, _createBaseUIEventDetails.createGenericEventDetails)(reason, event, {
      index
    }));
    onInlineHighlight?.(value);
  }
  const setIndices = (0, _useStableCallback.useStableCallback)(options => {
    const update = {};
    if (options.activeIndex !== undefined) {
      update.activeIndex = options.activeIndex;
    }
    if (options.selectedIndex !== undefined) {
      update.selectedIndex = options.selectedIndex;
    }
    store.update(update);
    const activeIndexOption = options.activeIndex;
    if (activeIndexOption === undefined) {
      return;
    }
    emitHighlight(activeIndexOption === null ? undefined : valuesRef.current[activeIndexOption], activeIndexOption ?? -1, options.type || _reasons.REASONS.none, options.event);
  });
  const setInputValue = (0, _useStableCallback.useStableCallback)((next, eventDetails) => {
    props.onInputValueChange?.(next, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }

    // A canceled selection clear must not suppress close-completion cleanup.
    hadInputClearRef.current = eventDetails.reason === _reasons.REASONS.inputClear;

    // If user is typing, ensure we don't auto-highlight on open due to a race
    // with the post-open effect that sets this flag.
    if (eventDetails.reason === _reasons.REASONS.inputChange) {
      // A controlled popup may ignore a close request. Resuming input proves the popup
      // is remaining open, so release the query captured for an exit animation.
      if (open && closeQuery !== null) {
        setCloseQuery(null);
      }
      const event = eventDetails.event;
      const inputType = event.inputType;
      // Treat composition commits as typed input; autofill may omit `inputType` or
      // report `insertReplacementText`.
      const isTypedInput = event.type === 'compositionend' || inputType != null && inputType !== '' && inputType !== 'insertReplacementText';
      if (isTypedInput) {
        const hasQuery = next.trim() !== '';
        if (hasQuery) {
          setQueryChangedAfterOpen(true);
        }
        // Defer index updates until after the filtered items have been derived to ensure
        // `onItemHighlighted` receives the latest item.
        pendingQueryHighlightRef.current = {
          hasQuery
        };

        // Virtualized lists own their scroller. Reset regular lists directly so a stale
        // composite registry cannot select a reordered item and scrolling cannot escape
        // the popup.
        const list = store.state.listElement;
        if (!store.state.virtualized && list) {
          const popup = popupRef.current;
          for (const ancestor of (0, _reactDom.getOverflowAncestors)(list.firstElementChild ?? list)) {
            if (!(0, _dom.isHTMLElement)(ancestor) || (popup ? !(0, _shadowDom.contains)(popup, ancestor) : ancestor.getAttribute('role') === 'dialog')) {
              break;
            }
            if ((0, _scrollable.isScrollableY)(ancestor)) {
              ancestor.scrollTop = 0;
              break;
            }
          }
        }
        if (hasQuery && autoHighlightMode && store.state.activeIndex == null && (open || inline)) {
          store.set('activeIndex', 0);
        }
      }
    } else if (eventDetails.reason === _reasons.REASONS.inputClear && next === '' && store.state.inputInsidePopup) {
      // A programmatic clear of an active query (e.g. after selecting an item with the
      // input inside the popup): restore the highlight to the selected item.
      pendingQueryHighlightRef.current = {
        hasQuery: false,
        selection: true
      };
    }
    setInputValueUnwrapped(next);
  });
  const handleInterruptedReopen = (0, _useStableCallback.useStableCallback)(isInputChange => {
    // Preserve values supplied with the reopen rather than owned by the interrupted close.
    const clearsPendingInput = !isInputChange && inputInsidePopup && !inline && inputValue !== '' && (String(inputValue).trim() === closeQuery || inputValue === selectedLabelString);

    // Keep the flag while a visible filter survives so the `items` sync cannot overwrite it.
    if (!isInputChange && (clearsPendingInput || inputValue === '' || inputMatchesSelectedValue)) {
      setQueryChangedAfterOpen(false);
    }
    setCloseQuery(null);
    if (clearsPendingInput) {
      // Cleanup clears omit the selection flag and reopening gesture.
      setInputValue('', (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.inputClear));
    }
  });

  // Calls `onOpenChange` for every open change that isn't ignored, with the combobox's own handling
  // around it, before the store commits the change.
  const handleOpenChange = (0, _useStableCallback.useStableCallback)((nextOpen, eventDetails) => {
    // If the `Empty` component is not used, the positioner or popup should be hidden
    // with CSS. In this case, allow the Escape key to bubble to close a parent popup
    // if there are no items to show.
    if (eventDetails.reason === _reasons.REASONS.escapeKey && hasItems && flatFilteredValues.length === 0 && !emptyRef.current) {
      eventDetails.allowPropagation();
    }
    props.onOpenChange?.(nextOpen, eventDetails);

    // A typed request must not highlight a later open: discard it when its own open is
    // rejected, or when any other open change goes through.
    if (pendingQueryHighlightRef.current?.hasQuery && eventDetails.reason === _reasons.REASONS.inputChange === eventDetails.isCanceled) {
      pendingQueryHighlightRef.current = null;
    }
    if (eventDetails.isCanceled) {
      return;
    }
    lastHighlight.openedByKey = nextOpen && eventDetails.reason === _reasons.REASONS.listNavigation;
    if (nextOpen && closeQuery !== null) {
      // `ComboboxInput` calls `setInputValue` before `setOpen`, so on an input-change reopen
      // `inputValue` is still the pre-keystroke value and the typed filter always survives.
      handleInterruptedReopen(eventDetails.reason === _reasons.REASONS.inputChange);
    }
    if (!nextOpen && queryChangedAfterOpen) {
      if (single) {
        if (!inline) {
          setCloseQuery(query);
        }
        // Avoid a flicker when closing the popup with an empty query.
        if (query === '') {
          setQueryChangedAfterOpen(false);
        }
      } else if (multiple) {
        if (!inline) {
          // Freeze the current query so filtering remains stable while exiting.
          setCloseQuery(query);
        }
        if (inputInsidePopup) {
          setIndices({
            activeIndex: null
          });
        }

        // Clear the input immediately on close while retaining filtering via closeQuery for exit animations
        // if the input is outside the popup. When the input is inside the popup, defer the clear until
        // unmount so the filtered list doesn't flash to unfiltered during the exit animation.
        if (!inputInsidePopup || inline) {
          setInputValue('', (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.inputClear, eventDetails.event, undefined, {
            isItemPress: eventDetails.reason === _reasons.REASONS.itemPress
          }));
        }
      }
    }
    if (!nextOpen && inputInsidePopup && (eventDetails.reason === _reasons.REASONS.focusOut || eventDetails.reason === _reasons.REASONS.outsidePress)) {
      setTouched(true);
      setFocused(false);
      if (validationMode === 'onBlur') {
        const valueToValidate = selectionMode === 'none' ? inputValue : selectedValue;
        validation.commit(valueToValidate);
      }
    }
  });
  const setSelectedValue = (0, _useStableCallback.useStableCallback)((nextValue, eventDetails) => {
    // Cast to `any` due to conditional value type (single vs. multiple).
    // The runtime implementation already ensures the correct value shape.
    onSelectedValueChange?.(nextValue, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }
    setSelectedValueUnwrapped(nextValue);
    const shouldFillInput = selectionMode === 'none' && popupRef.current && fillInputOnItemPress || single && !store.state.inputInsidePopup;
    if (shouldFillInput) {
      setInputValue(stringifyValueLabel(nextValue), (0, _createBaseUIEventDetails.createChangeEventDetails)(eventDetails.reason, eventDetails.event));
    }
  });
  const handleSelection = (0, _useStableCallback.useStableCallback)((event, itemValue) => {
    const targetEl = (0, _shadowDom.getTarget)(event);
    const overrideEvent = selectionEventRef.current ?? event;
    selectionEventRef.current = null;
    const eventDetails = (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.itemPress, overrideEvent);

    // Let the link handle the click.
    const href = (0, _shadowDom.closest)(targetEl, 'a')?.getAttribute('href');
    if (href) {
      if (href.startsWith('#')) {
        store.setOpen(false, eventDetails);
      }
      return;
    }
    if (multiple) {
      const currentSelectedValue = Array.isArray(selectedValue) ? selectedValue : [];
      const isCurrentlySelected = (0, _itemEquality.selectedValueIncludes)(currentSelectedValue, itemValue, isItemEqualToValue);
      const nextValue = isCurrentlySelected ? (0, _itemEquality.removeItem)(currentSelectedValue, itemValue, isItemEqualToValue) : [...currentSelectedValue, itemValue];
      setSelectedValue(nextValue, eventDetails);
      if (eventDetails.isCanceled) {
        return;
      }
      const wasFiltering = inputRef.current ? inputRef.current.value.trim() !== '' : false;
      if (!wasFiltering) {
        return;
      }
      if (store.state.inputInsidePopup) {
        setInputValue('', (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.inputClear, eventDetails.event, undefined, {
          isItemPress: true
        }));
        // A newly selected item stays highlighted through the clear; a deselection
        // falls back to the standard selection anchor.
        const pendingHighlight = pendingQueryHighlightRef.current;
        if (pendingHighlight && !isCurrentlySelected) {
          pendingHighlight.toggledValue = itemValue;
        }
      } else {
        store.setOpen(false, eventDetails);
      }
    } else {
      setSelectedValue(itemValue, eventDetails);
      if (eventDetails.isCanceled) {
        return;
      }
      store.setOpen(false, eventDetails);
    }
  });
  const requestSubmit = (0, _useStableCallback.useStableCallback)(() => {
    // Not `validation.inputRef`: outside a Field, every control shares it.
    const formElement = hiddenInputElementRef.current?.form ?? store.state.inputElement?.form;
    if (formElement && typeof formElement.requestSubmit === 'function') {
      formElement.requestSubmit();
    }
  });
  const handleUnmount = (0, _useStableCallback.useStableCallback)(() => {
    setQueryChangedAfterOpen(false);
    setCloseQuery(null);
    if (selectionMode === 'none') {
      setIndices({
        activeIndex: null,
        selectedIndex: null
      });
    } else {
      setIndices({
        activeIndex: null
      });
    }

    // Multiple selection mode:
    // If the user typed a filter and didn't select in multiple mode, clear the input
    // after close completes to avoid mid-exit flicker and start fresh on next open.
    // Single selection mode:
    // - If input is rendered inside the popup, clear it so the next open is blank
    // - If input is outside the popup, sync it to the selected value
    if (single || multiple && !hadInputClearRef.current) {
      const stringVal = single && !store.state.inputInsidePopup ? stringifyValueLabel(selectedValue) : '';
      if (inputRef.current && inputRef.current.value !== stringVal) {
        // If no selection was made, treat this as clearing the typed filter.
        const reason = stringVal === '' ? _reasons.REASONS.inputClear : _reasons.REASONS.none;
        setInputValue(stringVal, (0, _createBaseUIEventDetails.createChangeEventDetails)(reason));
      }
    }
  });

  // Support composing the Dialog component around an inline combobox.
  // `[role="dialog"]` is more interoperable than using a context, e.g. it can work
  // with third-party modal libraries, though the limitation is that the closest
  // `role=dialog` part must be the animated element.
  const resolvedPopupRef = React.useMemo(() => {
    if (inline && positionerElement) {
      return {
        current: (0, _shadowDom.closest)(positionerElement, '[role="dialog"]')
      };
    }
    return popupRef;
  }, [inline, positionerElement]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    animatedPopupRef.target = resolvedPopupRef;
  }, [animatedPopupRef, resolvedPopupRef]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(function syncSelectedIndex() {
    const closeQueryReleased = previousCloseQueryRef.current !== null && closeQuery === null;
    previousCloseQueryRef.current = closeQuery;

    // Closing indexes against the frozen filtered list. Reopening releases that query, so its
    // rendered coordinates must be synchronized again even though the popup is already open.
    if (open && (!closeQueryReleased || !hasItems)) {
      return;
    }

    // State-driven (not tied to the internal event path) so controlled closes
    // also clear a pointerdown that never received a matching item mouseup.
    if (!open) {
      pointerDownItemRef.current = null;
    }
    if (selectionMode === 'none') {
      return;
    }

    // Without `items`, look the selection up in the live registry of mounted item
    // values (the list stays mounted while closed when closed-state features need
    // it — trigger interaction and rendered-label autofill force-mount it). Mounted
    // items re-assert the index themselves when their registration moves; when
    // nothing is mounted the lookup resolves to `null` and each item re-registers
    // the index on the next open.
    // Keep the selected index in the coordinates of the list that is actually rendered.
    const registry = hasItems ? flatFilteredValues : valuesRef.current;
    setIndices({
      selectedIndex: (0, _itemEquality.findSelectionIndex)(registry, selectedValue, isItemEqualToValue, multiple)
    });
  }, [open, closeQuery, selectedValue, selectionMode, multiple, hasItems, flatFilteredValues, isItemEqualToValue, setIndices]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (items) {
      valuesRef.current = flatFilteredValues;
      listRef.current.length = flatFilteredValues.length;
    }
  }, [items, flatFilteredValues]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    // Controlled closes can bypass `setOpen`, and their exit animation may be interrupted.
    if (!open && pendingQueryHighlightRef.current?.hasQuery) {
      pendingQueryHighlightRef.current = null;
    }
  }, [open]);
  const syncHighlight = (0, _useStableCallback.useStableCallback)(() => {
    if (lastHighlight.query !== listQuery || pendingQueryHighlightRef.current) {
      lastHighlight.query = null;
    }

    // A kept-mounted dialog hides its inline list on close. Discard query-clear restoration
    // before it can overwrite the cleared highlight or report an item from the unfiltered list.
    if (!open && inline && resolvedPopupRef.current) {
      lastHighlight.query = null;
      pendingQueryHighlightRef.current = null;
      return;
    }
    const candidateItems = hasItemData ? flatFilteredValues : valuesRef.current;
    const pendingHighlight = pendingQueryHighlightRef.current;
    if (pendingHighlight) {
      // A directly rendered list remains visible when the popup state is closed, while a
      // kept-mounted Positioner is hidden and should stay inert.
      const listIsNavigable = open || inline || store.state.positionerElement?.hidden === false;
      if (pendingHighlight.hasQuery) {
        const input = inputRef.current;
        // Keep the request while results or a controlled popup opening are pending,
        // but do not restore an inline highlight after focus has left the input.
        if (!autoHighlightMode || String(inputValue).trim() === '' || inline && autoHighlightMode !== 'always' && (!input || (0, _shadowDom.activeElement)(input.ownerDocument) !== input)) {
          pendingQueryHighlightRef.current = null;
        } else if (listIsNavigable && (
        // Individually rendered items register without re-running this effect, and their
        // registry has holes mid-reindex, so resolve their request immediately.
        candidateItems[0] !== undefined || !hasItemData)) {
          store.set('activeIndex', 0);
          pendingQueryHighlightRef.current = null;
        }
      } else if (String(inputValue).trim() === '') {
        // Only handle the clear once it has committed (a controlled input may reject it),
        // so a restore cannot fire while a query is still active.
        pendingQueryHighlightRef.current = null;
        if (listIsNavigable) {
          const clearedBySelection = pendingHighlight.selection;
          if (autoHighlightMode === 'always' && !clearedBySelection && store.state.selectionMode === 'none') {
            // There is no selection to restore in Autocomplete. Keep the first-item reset
            // synchronous so list navigation sees it before a directly rendered list closes.
            store.set('activeIndex', 0);
          }

          // Items re-mounted by the clear publish their composite indices in a follow-up
          // commit, so the item registries are mid-update here. Defer past React's cascade.
          queueMicrotask(() => {
            if (!store.select('open') && (!store.state.inline || resolvedPopupRef.current) || inputRef.current && inputRef.current.value.trim() !== '') {
              return;
            }

            // Return the highlight to the selected item, the same anchor the popup uses
            // when it first opens. Read the selection through the store so consumers can
            // pass an inline `isItemEqualToValue` or a fresh `selectedValue` array without
            // re-running this effect on every render.
            const currentSelectedValue = store.state.selectedValue;
            const isMultiple = store.state.selectionMode === 'multiple';
            const hasSelection = isMultiple && Array.isArray(currentSelectedValue) ? currentSelectedValue.length > 0 : store.state.selectionMode !== 'none' && currentSelectedValue != null;
            if (hasSelection) {
              const registry = hasItemData ? flatFilteredValues : valuesRef.current;
              // A selection-driven clear keeps the just-selected item highlighted;
              // otherwise return to the open anchor. A selection that is no longer in
              // the list drops the highlight rather than leaving it on whichever item
              // now occupies that index.
              // `findItemIndex` resolves to -1 when no value was toggled.
              const toggledIndex = (0, _itemEquality.findItemIndex)(registry, pendingHighlight.toggledValue, store.state.isItemEqualToValue);
              store.set('activeIndex', toggledIndex !== -1 ? toggledIndex : (0, _itemEquality.findSelectionIndex)(registry, currentSelectedValue, store.state.isItemEqualToValue, isMultiple));
            } else if (clearedBySelection) {
              store.set('activeIndex', null);
            } else if (autoHighlightMode === 'always') {
              store.set('activeIndex', 0);
            }
          });
        }
      }
    }
    if (!open && !inline) {
      return;
    }
    const storeActiveIndex = store.state.activeIndex;
    if (storeActiveIndex == null) {
      if (autoHighlightMode === 'always' && candidateItems.length > 0) {
        store.set('activeIndex', 0);
        return;
      }
      emitHighlight(undefined, -1, _reasons.REASONS.none);
      return;
    }
    const itemValue = candidateItems[storeActiveIndex];
    const previousValue = lastHighlight.value;
    const isSameItem = (0, _itemEquality.compareItemEquality)(itemValue, previousValue, isItemEqualToValue);

    // On a refresh, the item can survive even when its old index is out of bounds.
    if (lastHighlight.query !== null && previousValue !== undefined && lastHighlight.index === storeActiveIndex && !isSameItem) {
      const newIndex = (0, _itemEquality.findItemIndex)(flatFilteredValues, previousValue, isItemEqualToValue);
      if (newIndex !== -1) {
        store.set('activeIndex', newIndex);
        emitHighlight(flatFilteredValues[newIndex], newIndex);
        return;
      }
    }
    if (storeActiveIndex >= candidateItems.length) {
      emitHighlight(undefined, -1, _reasons.REASONS.none);
      store.set('activeIndex', null);
      return;
    }
    if (lastHighlight.index !== storeActiveIndex || !isSameItem) {
      emitHighlight(itemValue, storeActiveIndex, _reasons.REASONS.none);
    }
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(syncHighlight, [activeIndex, autoHighlightMode, syncHighlight, lastHighlight, listQuery, hasItemData, flatFilteredValues, inline, open, resolvedPopupRef, store,
  // Reruns the effect when the query changes without affecting the deps above, such as
  // clearing the input when no items are filtered out (individually rendered items).
  inputValue]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (selectionMode === 'none') {
      setFilled(String(inputValue) !== '');
      return;
    }
    setFilled(multiple ? Array.isArray(selectedValue) && selectedValue.length > 0 : selectedValue != null);
  }, [setFilled, selectionMode, inputValue, selectedValue, multiple]);

  // Ensures that the active index is not set to 0 when the list is empty.
  // This avoids needing to press ArrowDown twice under certain conditions.
  React.useEffect(() => {
    if (hasItems && autoHighlightMode && flatFilteredValues.length === 0) {
      setIndices({
        activeIndex: null
      });
    }
  }, [hasItems, autoHighlightMode, flatFilteredValues.length, setIndices]);
  function handleQueryChanged() {
    if (open && query !== '' && query !== String(initialDefaultInputValue) && !inputMatchesSelectedValue) {
      setQueryChangedAfterOpen(true);
    }
  }
  function handleOpenChanged() {
    // A controlled `open` prop can interrupt the close without calling `setOpen`.
    if (open && closeQuery !== null) {
      handleInterruptedReopen(false);
    }
  }

  // These sync triggers can run in the same commit while still seeing the pre-commit `inputValue`.
  // This render-scoped flag prevents duplicate callbacks and resets so canceled writes can retry.
  let syncedSelectedLabel = false;
  function syncInputToSelectedLabel() {
    if (!syncedSelectedLabel && inputValue !== selectedLabelString) {
      syncedSelectedLabel = true;
      setInputValue(selectedLabelString, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.none));
    }
  }
  function handleSelectedValueChanged() {
    if (selectionMode === 'none') {
      return;
    }
    clearErrors(name);
    setDirty((0, _itemEquality.isSelectedValueDirty)(selectedValue, validityData.initialValue, isItemEqualToValue));
    validation.change(selectedValue);
    if (inputTracksSelection) {
      syncInputToSelectedLabel();
    }
  }

  // The label catches accessor changes while the items identity restores the selected label after
  // a one-step input clear followed by a data reload. The shared sync prevents duplicate writes
  // when both change in the same commit.
  function syncInputAfterItemsOrLabelChange() {
    if (syncLabelOnItemsChange) {
      syncInputToSelectedLabel();
    }
  }
  function handleInputValueChanged() {
    if (selectionMode !== 'none') {
      return;
    }
    clearErrors(name);
    setDirty(inputValue !== validityData.initialValue);
    validation.change(inputValue);
  }
  (0, _useValueChanged.useValueChanged)(query, handleQueryChanged);
  (0, _useValueChanged.useValueChanged)(open, handleOpenChanged);
  (0, _useValueChanged.useValueChanged)(selectedValue, handleSelectedValueChanged);
  (0, _useValueChanged.useValueChanged)(selectedLabelString, syncInputAfterItemsOrLabelChange);
  (0, _useValueChanged.useValueChanged)(items, syncInputAfterItemsOrLabelChange);
  (0, _useValueChanged.useValueChanged)(inputValue, handleInputValueChanged);
  const ariaHasPopup = grid ? 'grid' : 'listbox';
  // An inline list is permanently expanded (see `ComboboxStore.interactions`).
  const expanded = open || inline;
  const ariaExpanded = expanded ? 'true' : 'false';
  const ariaControls = expanded ? listElement?.id : undefined;
  const role = React.useMemo(() => {
    const isPlainInput = inputElement?.tagName === 'INPUT';
    // During SSR and initial hydration, the input ref is not available yet.
    // Assume an input-like control so combobox ARIA attributes are present.
    const shouldTreatAsInput = inputElement == null || isPlainInput;
    // A non-input control only takes on combobox semantics while the list is exposed, which for
    // an inline list is the whole time.
    const shouldApplyAria = shouldTreatAsInput || expanded;
    const reference = shouldTreatAsInput ? {
      autoComplete: 'off',
      spellCheck: 'false',
      autoCorrect: 'off',
      autoCapitalize: 'none'
    } : {};
    if (shouldApplyAria) {
      reference.role = 'combobox';
      reference['aria-expanded'] = ariaExpanded;
      reference['aria-haspopup'] = ariaHasPopup;
      reference['aria-controls'] = ariaControls;
      // `readOnly` accepts no input, so no completion of any kind is offered.
      reference['aria-autocomplete'] = readOnly ? 'none' : autoComplete;
    }
    return {
      reference,
      floating: {
        role: 'presentation'
      }
    };
  }, [inputElement, expanded, ariaExpanded, ariaHasPopup, ariaControls, autoComplete, readOnly]);

  // `readOnly` locks the value, not the interaction: the popup opens and can be browsed.
  // Value changes stay blocked in `ComboboxItem`, `ComboboxInput`'s keydown, `ComboboxTrigger`'s
  // typeahead, the clear/remove parts, and the hidden input's autofill handler.
  const click = (0, _useClick.useClick)(store.interactions, {
    enabled: !disabled && openOnInputClick,
    event: 'mousedown-only',
    toggle: false,
    // Apply a small delay for touch to let mobile viewport/keyboard positioning settle.
    // This avoids top-bottom flip flickers if the preferred position is "top" when first tapping.
    touchOpenDelay: inputInsidePopup ? 0 : 100,
    reason: _reasons.REASONS.inputPress
  });
  const dismiss = (0, _useDismiss.useDismiss)(store.interactions, {
    enabled: !disabled && !inline,
    outsidePressEvent: {
      mouse: 'sloppy',
      // The visual viewport (affected by the mobile software keyboard) can be
      // somewhat small. The user may want to scroll the screen to see more of
      // the popup.
      touch: 'intentional'
    },
    // Without a popup, let the Escape key bubble the event up to other popups' handlers.
    bubbles: inline ? true : undefined,
    outsidePress(event) {
      const target = (0, _shadowDom.getTarget)(event);
      return !(0, _shadowDom.contains)(triggerElement, target) && !(0, _shadowDom.contains)(clearRef.current, target) && !(0, _shadowDom.contains)(chipsContainerRef.current, target) && !(0, _shadowDom.contains)(inputGroupElement, target);
    }
  });
  const listNavigation = (0, _useListNavigation.useListNavigation)(store.interactions, {
    enabled: !disabled,
    id,
    listRef,
    activeIndex,
    selectedIndex,
    virtual: true,
    loopFocus,
    allowEscape: loopFocus && !autoHighlightMode,
    focusItemOnOpen: queryChangedAfterOpen || selectionMode === 'none' && !autoHighlightMode ? false : 'auto',
    focusItemOnHover: highlightItemOnHover,
    resetOnPointerLeave: !keepHighlight,
    orientation: grid ? 'horizontal' : undefined,
    rtl: direction === 'rtl',
    disabledIndices: _empty.EMPTY_ARRAY,
    grid: grid ? _gridNavigation.gridNavigation : undefined,
    onNavigate(nextActiveIndex, event) {
      // Ignore automatic navigation while closed, including selected-index sync for inline lists.
      // Inline lists remain navigable while `open` is false, so still allow resets (clearing the
      // highlight when an unbound inline list unmounts, e.g. in a closed dialog).
      if (!event && !open && !(inline && nextActiveIndex === null) ||
      // A reopen that interrupts the exit transition keeps this status for a frame.
      !open && transitionStatus === 'ending') {
        return;
      }
      const openedByKey = lastHighlight.openedByKey;
      lastHighlight.openedByKey = false;

      // Re-registering the same selection can propose its new index after the user navigated.
      const previousSelection = lastHighlight.selection;
      if (!event && nextActiveIndex !== null && lastHighlight.query !== null && (Object.is(previousSelection, selectedValue) || (multiple ? !(0, _itemEquality.isSelectedValueDirty)(selectedValue, previousSelection, isItemEqualToValue) : (0, _itemEquality.compareItemEquality)(selectedValue, previousSelection, isItemEqualToValue)))) {
        return;
      }
      setIndices({
        activeIndex: nextActiveIndex,
        type: openedByKey && !event ? _reasons.REASONS.keyboard : (0, _getHighlightReason.getHighlightReason)(event),
        event: event?.nativeEvent
      });
    }
  });
  const inputProps = React.useMemo(() => (0, _mergeProps.mergeProps)(listNavigation.reference, {
    onKeyDown(event) {
      // In grid mode the navigation hook treats ArrowLeft/ArrowRight as horizontal
      // grid movement. When the input has focus and no item is highlighted the user
      // is still editing the query, so let the input keep its native caret behavior.
      if (grid && store.state.activeIndex == null && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventBaseUIHandler();
      }
    }
  }, dismiss.reference, click.reference, role.reference), [listNavigation.reference, dismiss.reference, click.reference, role.reference, grid, store]);
  const popupProps = React.useMemo(() => (0, _mergeProps.mergeProps)(_popupStoreUtils.FOCUSABLE_POPUP_PROPS, dismiss.floating), [dismiss.floating]);
  const listProps = React.useMemo(() => (0, _mergeProps.mergeProps)(listNavigation.floating, role.floating), [listNavigation.floating, role.floating]);
  const itemRoot = React.useMemo(() => {
    const listNavigationItemProps = listNavigation.item;
    return {
      // Combobox keeps focus on the input; item focus would incorrectly sync
      // list navigation state from DOM focus.
      props: listNavigationItemProps ? {
        ...listNavigationItemProps,
        onFocus: undefined
      } : _empty.EMPTY_OBJECT,
      id,
      selectionMode,
      disabled,
      readOnly,
      isItemEqualToValue
    };
  }, [listNavigation.item, id, selectionMode, disabled, readOnly, isItemEqualToValue]);
  store.useContextCallback('handleUnmount', handleUnmount);
  store.useContextCallback('setInputValue', setInputValue);
  store.useContextCallback('setSelectedValue', setSelectedValue);
  store.useContextCallback('setIndices', setIndices);
  store.useContextCallback('handleSelection', handleSelection);
  store.useContextCallback('forceMount', forceMount);
  store.useContextCallback('requestSubmit', requestSubmit);
  const propBags = {
    popupProps,
    listProps,
    inputProps,
    activeTriggerProps: triggerProps,
    itemRoot
  };

  // The prop bags must be in the store before the parts render: they read them with `useStore`
  // during render, and a layout effect commits only after all children have rendered.
  (0, _useOnFirstRender.useOnFirstRender)(() => {
    store.update(propBags);
  });
  const syncedValues = {
    ...rootValues,
    ...propBags,
    openMethod
  };
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    // `inputOwnsFormValue` is derived here rather than during render because `ComboboxInput`
    // writes it from a ref callback earlier in the same commit, and it has to land in this same
    // `update` so subscribers never observe an intermediate snapshot. That is also why
    // `store.useSyncedValues` can't be used yet: it would need a second write. The dependencies
    // are derived from `syncedValues` so a newly synchronized field can't be forgotten here.
    store.update({
      ...syncedValues,
      inputOwnsFormValue: selectionMode === 'none' && (inlineProp || !store.state.inputInsidePopup)
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, ...Object.values(syncedValues)]);
  const hiddenInputRef = (0, _useMergedRefs.useMergedRefs)(inputRefProp, validation.inputRef, hiddenInputElementRef);
  const itemsContextValue = React.useMemo(() => ({
    hasItems,
    filteredItems,
    flatFilteredValues
  }), [hasItems, filteredItems, flatFilteredValues]);
  const serializedValue = React.useMemo(() => {
    if (Array.isArray(fieldRawValue)) {
      return '';
    }
    return (0, _resolveValueLabel.stringifyAsValue)(fieldRawValue, itemToStringValue);
  }, [fieldRawValue, itemToStringValue]);
  const hasMultipleSelection = multiple && Array.isArray(selectedValue) && selectedValue.length > 0;
  // `multiple` submits through `hiddenInputs`, and the visible input owns the form value when
  // it's outside the popup in `none` mode.
  const hiddenInputOwnsValue = !multiple && !(selectionMode === 'none' && inputOwnsFormValue);
  const hiddenInputName = hiddenInputOwnsValue ? name : undefined;
  const hiddenInputs = React.useMemo(() => {
    if (!multiple || !Array.isArray(selectedValue) || !name) {
      return null;
    }
    return selectedValue.map(value => {
      const currentSerializedValue = (0, _resolveValueLabel.stringifyAsValue)(value, itemToStringValue);
      return /*#__PURE__*/(0, _jsxRuntime.jsx)("input", {
        type: "hidden",
        form: form,
        name: name,
        value: currentSerializedValue,
        disabled: disabled
      }, currentSerializedValue);
    });
  }, [multiple, selectedValue, form, name, itemToStringValue, disabled]);
  const children = /*#__PURE__*/(0, _jsxRuntime.jsxs)(React.Fragment, {
    children: [props.children, /*#__PURE__*/(0, _jsxRuntime.jsx)("input", {
      ...validation.getValidationProps(disabled, {
        // Move focus when the hidden input is focused.
        onFocus() {
          if (inputInsidePopup) {
            triggerElement?.focus();
            return;
          }
          (inputRef.current || triggerElement)?.focus();
        },
        // Handle browser autofill.
        onChange(event) {
          if (
          // Browsers autofill the visible input directly when it owns the form value, but can
          // classify this nameless one as another field (such as the next address line).
          // Autofill only writes a single scalar value, so `multiple` ignores it.
          !hiddenInputOwnsValue ||
          // Workaround for https://github.com/react/react/issues/9023
          event.nativeEvent.defaultPrevented || disabled || readOnly) {
            return;
          }
          const nextValue = event.currentTarget.value;
          const nextValueLower = nextValue.toLowerCase();
          const details = (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.none, event.nativeEvent);
          const findSerializedMatchIndex = () => valuesRef.current.findIndex(candidate => (0, _resolveValueLabel.stringifyAsValue)(candidate, itemToStringValue).toLowerCase() === nextValueLower || stringifyValueLabel(candidate).toLowerCase() === nextValueLower);
          function handleChange() {
            if (selectionMode === 'none') {
              setInputValue(nextValue, details);
              return;
            }

            // Preserve the original serialized matching, then fall back to rendered text,
            // which browsers can autofill for primitive values like `value="US">United States`.
            let matchingIndex = findSerializedMatchIndex();
            if (matchingIndex === -1) {
              matchingIndex = valuesRef.current.findIndex((_, index) => {
                const renderedLabel = labelsRef.current[index];
                return renderedLabel != null && renderedLabel.toLowerCase() === nextValueLower;
              });
            }

            // A miss (`-1`) reads `undefined`.
            const matchingValue = valuesRef.current[matchingIndex];
            if (matchingValue != null) {
              // `setSelectedValue` may be canceled by `onValueChange`; rely on
              // `useValueChanged` to mark the field dirty and run validation only
              // when the value actually changes.
              setSelectedValue(matchingValue, details);
            }
          }

          // Only single-selection autofill matches against the registered values/labels.
          // `multiple` ignores autofill and `none` just writes the input value, so avoid the
          // sticky `forceMounted` mount (which never resets) for those modes.
          if (single) {
            forceMount();
            if (items && findSerializedMatchIndex() === -1) {
              // `forceMount` only refreshes the derived labels for the `items` prop. When
              // serialized matching misses, also mount the list so rendered labels (which can
              // differ from the serialized values) are registered for autofill matching.
              store.set('forceMounted', true);
            }
          }
          queueMicrotask(handleChange);
        }
      }),
      id: id && hiddenInputName == null ? `${id}-hidden-input` : undefined,
      form: form,
      name: hiddenInputName,
      type: (0, _getHiddenInputType.getHiddenInputType)(setValidityData !== _noop.NOOP, name, formAutoComplete, required, inputRefProp),
      autoComplete: formAutoComplete,
      disabled: disabled,
      required: required && !hasMultipleSelection,
      readOnly: readOnly,
      value: serializedValue,
      ref: hiddenInputRef,
      style: hiddenInputName ? _visuallyHidden.visuallyHiddenInput : _visuallyHidden.visuallyHiddenInputPinned,
      onInvalid: _handleHiddenInputInvalid.handleHiddenInputInvalid,
      tabIndex: -1,
      "aria-hidden": true,
      suppressHydrationWarning: true
    }), hiddenInputs]
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_ComboboxRootContext.ComboboxRootContext.Provider, {
    value: store,
    children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_ComboboxRootContext.ComboboxHasItemsContext.Provider, {
      value: hasItems,
      children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_ComboboxRootContext.ComboboxDerivedItemsContext.Provider, {
        value: itemsContextValue,
        children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_ComboboxRootContext.ComboboxInputValueContext.Provider, {
          value: inputValue,
          children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_ComboboxRootContext.ComboboxDisabledContext.Provider, {
            value: disabled,
            children: children
          })
        })
      })
    })
  });
}