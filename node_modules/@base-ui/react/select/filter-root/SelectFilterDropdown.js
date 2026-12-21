"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterDropdown = SelectFilterDropdown;
var React = _interopRequireWildcard(require("react"));
var _useControlled = require("@base-ui/utils/useControlled");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _FilterDropdownRoot = require("../../filter-dropdown/root/FilterDropdownRoot");
var _useKeyboardOpenReset = require("../../filter-dropdown/root/useKeyboardOpenReset");
var _useFilterDropdownCloseQuery = require("../../filter-dropdown/root/useFilterDropdownCloseQuery");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _itemEquality = require("../../internals/itemEquality");
var _SelectRootContext = require("../root/SelectRootContext");
var _SelectFilterContext = require("./SelectFilterContext");
var _SelectFilterImpl = require("./SelectFilterImpl");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Reads the select store, which is only available below the select root, and hands the filter
 * engine the list the select navigates and the command that moves its highlight. The query is
 * owned here; the select root keeps sole ownership of the open state and the selection.
 */
function SelectFilterDropdown(props) {
  const {
    value: valueProp,
    defaultValue = '',
    onValueChange,
    filter,
    autoHighlight = false,
    locale,
    children
  } = props;
  const store = (0, _SelectRootContext.useSelectRootContext)();
  const open = store.useState('open');
  const mounted = store.useState('mounted');
  const disabled = store.useState('disabled');
  const keyboardOpen = store.useState('keyboardOpen');
  const id = store.useState('id');
  const triggerElement = store.useState('triggerElement');
  const [value, setValue] = (0, _useControlled.useControlled)({
    controlled: valueProp,
    default: defaultValue,
    name: 'SelectFilterProvider',
    state: 'value'
  });

  // Navigation starts from the selected option until the query changes during this open. It
  // stays off through the exit, so closing doesn't highlight the selected option.
  const [queryChanged, setQueryChanged] = React.useState(false);
  const [previousOpen, setPreviousOpen] = React.useState(open);
  if (open !== previousOpen) {
    setPreviousOpen(open);
    if (open) {
      setQueryChanged(false);
    }
  }

  // The value a multiple select toggled while filtering, to highlight once the query clears.
  const toggledItemRef = React.useRef(null);
  const virtualPressRef = React.useRef(false);
  const handleValueChange = (0, _useStableCallback.useStableCallback)((nextValue, eventDetails) => {
    onValueChange?.(nextValue, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }
    setValue(nextValue);
    // A reopen during the exit settles the pending close reset, which is no query change.
    if (eventDetails.reason !== _reasons.REASONS.popupClose) {
      setQueryChanged(true);
    }
  });

  // Like a combobox with its input in the popup, a multiple select clears the query when an item
  // is pressed.
  store.useContextCallback('onItemToggle', (itemValue, eventDetails) => {
    if (value.trim() === '') {
      return;
    }
    toggledItemRef.current = {
      value: itemValue
    };
    const clearDetails = (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.inputClear, eventDetails.event, undefined, {
      isItemPress: true
    });
    handleValueChange('', clearDetails);
    if (clearDetails.isCanceled) {
      toggledItemRef.current = null;
    }
  });
  const query = (0, _useFilterDropdownCloseQuery.useFilterDropdownCloseQuery)({
    open,
    mounted,
    value,
    onValueChange: handleValueChange
  });
  store.useSyncedValue('navigateFromSelected', value === '' && !queryChanged);
  (0, _useKeyboardOpenReset.useKeyboardOpenReset)(store, open, keyboardOpen);
  const getActiveIndex = (0, _useStableCallback.useStableCallback)(() => store.state.activeIndex);
  const setActiveIndex = (0, _useStableCallback.useStableCallback)(index => {
    store.set('activeIndex', index);
  });

  // An item a multiple select toggled while filtering stays highlighted once the query clears.
  // The press commits with the clear, so a controlled query that ignores it drops the item.
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    const toggled = toggledItemRef.current;
    toggledItemRef.current = null;
    if (toggled === null || query !== '') {
      return;
    }
    // The options that the clear mounts publish their indexes in follow-up commits, each of
    // which resets the positional highlight, so restore it once React's cascade has finished.
    queueMicrotask(() => {
      if (!store.select('open')) {
        return;
      }
      const index = (0, _itemEquality.findItemIndex)(store.context.valuesRef.current, toggled.value, store.state.isItemEqualToValue);
      if (index !== -1) {
        store.set('activeIndex', index);
      }
    });
  });

  // Read by every option, so it holds nothing that changes with the highlight.
  const navigationContext = React.useMemo(() => ({
    virtualPressRef
  }), []);

  // Trust the rendered element's id once it exists: an explicitly empty id must not fall back to a
  // registered id that no element carries.
  const triggerId = triggerElement ? triggerElement.id || null : id;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectFilterContext.SelectFilterImplContext.Provider, {
    value: _SelectFilterImpl.SELECT_FILTER_IMPL,
    children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectFilterContext.SelectFilterNavigationContext.Provider, {
      value: navigationContext,
      children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_FilterDropdownRoot.FilterDropdownRoot, {
        open: open,
        openedByKeyboard: keyboardOpen,
        disabled: disabled,
        value: value
        // A query kept while fully closed would leave only its matches registered for the
        // trigger's typeahead.
        ,
        query: mounted ? query : '',
        onValueChange: handleValueChange,
        filter: filter,
        autoHighlight: autoHighlight,
        locale: locale,
        triggerId: triggerId,
        listRef: store.context.listRef,
        getActiveIndex: getActiveIndex,
        setActiveIndex: setActiveIndex,
        children: children
      })
    })
  });
}