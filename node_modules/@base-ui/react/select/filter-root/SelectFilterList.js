"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectFilterList = void 0;
var React = _interopRequireWildcard(require("react"));
var _owner = require("@base-ui/utils/owner");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _useMergedRefs = require("@base-ui/utils/useMergedRefs");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _FilterDropdownList = require("../../filter-dropdown/list/FilterDropdownList");
var _FilterDropdownRootContext = require("../../filter-dropdown/root/FilterDropdownRootContext");
var _refocusOwner = require("../../filter-dropdown/utils/refocusOwner");
var _CompositeListContext = require("../../internals/composite/list/CompositeListContext");
var _LabelableContext = require("../../internals/labelable-provider/LabelableContext");
var _resolveAriaLabelledBy = require("../../utils/resolveAriaLabelledBy");
var _resolvePopupLabel = require("../../internals/resolvePopupLabel");
var _styles = require("../../utils/styles");
var _dispatchClickWithModifiers = require("../../utils/dispatchClickWithModifiers");
var _SelectRootContext = require("../root/SelectRootContext");
var _useSelectFilterKeyDown = require("./useSelectFilterKeyDown");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * The option list of a filterable select: a listbox inside the popup dialog that holds the
 * input. Keys that land on an option are handed back to the input. A screen reader can focus the
 * list itself, which then navigates in place.
 */const SelectFilterList = exports.SelectFilterList = /*#__PURE__*/React.forwardRef(function SelectFilterList(componentProps, forwardedRef) {
  const store = (0, _SelectRootContext.useSelectRootContext)();
  const {
    labelId: fieldLabelId
  } = (0, _LabelableContext.useLabelableContext)();
  const {
    onItemsChange,
    focusOwnerRef
  } = (0, _FilterDropdownRootContext.useFilterDropdownRootContext)();
  const {
    listRef
  } = (0, _FilterDropdownRootContext.useFilterDropdownItemContext)();
  const {
    subscribeMapChange
  } = (0, _CompositeListContext.useCompositeListContext)();
  const id = store.useState('id');
  const labelId = store.useState('labelId');
  const multiple = store.useState('multiple');
  const readOnly = store.useState('readOnly');
  const hasScrollArrows = store.useState('hasScrollArrows');
  const openMethod = store.useState('openMethod');
  const setListElement = store.useStateSetter('listElement');
  const highlightedItemId = store.useState('highlightedItemId');
  const [listFocused, setListFocused] = React.useState(false);
  const value = (0, _FilterDropdownRootContext.useFilterDropdownValueContext)();
  const handleInputKeyDown = (0, _useSelectFilterKeyDown.useSelectFilterKeyDown)(value !== '');
  const handleKeyDown = (0, _useStableCallback.useStableCallback)(event => {
    const owner = focusOwnerRef.current;
    if (owner == null || (0, _shadowDom.activeElement)((0, _owner.ownerDocument)(owner)) === owner || !(0, _shadowDom.contains)(event.currentTarget, (0, _shadowDom.getTarget)(event.nativeEvent)) ||
    // An option that already acted on the key keeps it.
    event.defaultPrevented) {
      return;
    }

    // Safari VoiceOver focuses the list as its cursor moves onto it, and only reads the options
    // through the focused list's `aria-activedescendant`. Navigate in place there, like a
    // standalone listbox, until the highlight steps back out to the input.
    if ((0, _shadowDom.getTarget)(event.nativeEvent) === event.currentTarget) {
      const {
        key
      } = event;
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
        event.stopPropagation();
        store.state.inputProps.onKeyDown?.(event);
        if (store.state.activeIndex === null) {
          (0, _refocusOwner.refocusOwner)(owner);
        }
        return;
      }
      const activeItem = store.state.highlightedItem;
      if ((key === 'Enter' || key === ' ') && activeItem) {
        event.preventDefault();
        (0, _dispatchClickWithModifiers.dispatchClickWithModifiers)(activeItem, event);
        return;
      }
    }

    // Real focus can land inside the list while the input still owns the keyboard: a scrollbar
    // press focuses the list itself, and a screen reader following `aria-activedescendant`
    // focuses the highlighted option. Hand focus back and route the key as the input would; a
    // typing key's default action follows the moved focus into the input.
    (0, _refocusOwner.refocusOwner)(owner);
    handleInputKeyDown(event);
  });

  // `null` distinguishes the initial registration from a list emptied by filtering.
  const previousItemsRef = React.useRef(null);
  const handleItemMapChange = (0, _useStableCallback.useStableCallback)(() => {
    const items = [...listRef.current];
    const previousItems = previousItemsRef.current;
    const changed = previousItems === null || previousItems.length !== items.length || items.some((item, index) => item !== previousItems[index]);
    if (!changed) {
      return;
    }
    previousItemsRef.current = items;
    if (previousItems !== null) {
      // A positional highlight must not silently move to another option when live items are
      // inserted, removed, or reordered.
      onItemsChange(previousItems);
      // The list's scroll range changed with its content.
      const listElement = store.state.listElement;
      if (listElement) {
        store.context.handleScrollArrowVisibility(listElement);
      }
    }
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    return subscribeMapChange(handleItemMapChange);
  }, [subscribeMapChange, handleItemMapChange]);
  const ariaLabelledBy = (0, _resolvePopupLabel.resolvePopupLabel)(componentProps, null, (0, _resolveAriaLabelledBy.resolveAriaLabelledBy)(fieldLabelId, labelId) ?? null);
  const internalProps = {
    role: 'listbox',
    'aria-multiselectable': multiple || undefined,
    'aria-readonly': readOnly || undefined,
    'aria-labelledby': ariaLabelledBy,
    'aria-activedescendant': listFocused ? highlightedItemId : undefined,
    onKeyDown: handleKeyDown,
    onFocus(event) {
      if ((0, _shadowDom.getTarget)(event.nativeEvent) === event.currentTarget) {
        setListFocused(true);
      }
    },
    onBlur(event) {
      if ((0, _shadowDom.getTarget)(event.nativeEvent) === event.currentTarget) {
        setListFocused(false);
      }
    },
    onScroll(event) {
      store.context.scrollHandlerRef.current?.(event.currentTarget);
    },
    className: hasScrollArrows && openMethod !== 'touch' ? _styles.styleDisableScrollbar.className : undefined
  };
  const ref = (0, _useMergedRefs.useMergedRefs)(forwardedRef, setListElement);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_FilterDropdownList.FilterDropdownList
  // The list's id is resolved with the rendered element's, which the input's
  // `aria-controls` follows.
  , {
    id: id === undefined ? undefined : `${id}-list`,
    ...componentProps,
    internalProps: internalProps,
    ref: ref
  });
});
if (process.env.NODE_ENV !== "production") SelectFilterList.displayName = "SelectFilterList";