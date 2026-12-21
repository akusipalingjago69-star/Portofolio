"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectItemPlain = exports.SelectItem = void 0;
var React = _interopRequireWildcard(require("react"));
var _SelectRootContext = require("../root/SelectRootContext");
var _useCompositeListItem = require("../../internals/composite/list/useCompositeListItem");
var _useRenderElement = require("../../internals/useRenderElement");
var _SelectItemContext = require("./SelectItemContext");
var _useButton = require("../../internals/use-button");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _itemEquality = require("../../internals/itemEquality");
var _event = require("../../utils/popups/event");
var _dispatchClickWithModifiers = require("../../utils/dispatchClickWithModifiers");
var _SelectFilterContext = require("../filter-root/SelectFilterContext");
var _jsxRuntime = require("react/jsx-runtime");
const SelectItemPlain = exports.SelectItemPlain = /*#__PURE__*/React.forwardRef(function SelectItem(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    value: itemValue = null,
    label,
    disabled: disabledProp = false,
    nativeButton = false,
    ...elementProps
  } = componentProps;
  const textRef = React.useRef(null);
  // The list publishes each item's value and text element in list order, from which the select
  // derives the selected index and the element the aligned popup measures. The list republishes
  // when the metadata object changes, so it is kept until the value changes.
  const metadata = React.useMemo(() => ({
    value: itemValue,
    textRef
  }), [itemValue]);
  const listItem = (0, _useCompositeListItem.useCompositeListItem)({
    guess: true,
    label,
    textRef,
    metadata
  });
  const store = (0, _SelectRootContext.useSelectRootContext)();
  const {
    props: itemProps,
    multiple,
    disabled: selectDisabled,
    readOnly,
    isItemEqualToValue
  } = store.useState('itemRoot');
  const disabled = selectDisabled || disabledProp;
  const highlighted = store.useState('isActive', listItem.index);
  const activeWhileOpen = store.useState('isActiveWhileOpen', listItem.index);
  const selected = store.useState('isSelected', itemValue);
  const index = listItem.index;
  const itemRef = React.useRef(null);
  const pointerTypeRef = React.useRef('mouse');
  const allowMouseSelectionRef = React.useRef(false);
  const {
    getButtonProps,
    buttonRef
  } = (0, _useButton.useButton)({
    disabled,
    focusableWhenDisabled: true,
    native: nativeButton,
    composite: true
  });
  const state = {
    disabled,
    selected,
    highlighted
  };
  function commitSelection(event) {
    // A forced-open select (`open`/`defaultOpen`) can still receive item activations even
    // when the root is disabled or read-only, so guard the commit here too.
    if (selectDisabled || readOnly) {
      return;
    }
    const selectedValue = store.state.selectedValue;
    if (multiple) {
      const currentValue = Array.isArray(selectedValue) ? selectedValue : [];
      const nextValue = selected ? (0, _itemEquality.removeItem)(currentValue, itemValue, isItemEqualToValue) : [...currentValue, itemValue];
      store.context.setValue(nextValue, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.itemPress, event), {
        value: itemValue
      });
    } else {
      store.context.setValue(itemValue, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.itemPress, event));
      store.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.itemPress, event));
    }
  }
  function resetDragMovement() {
    store.context.selectionRef.current.dragY = 0;
  }
  const defaultProps = {
    role: 'option',
    'aria-selected': selected,
    tabIndex: activeWhileOpen ? 0 : -1,
    onKeyDown(event) {
      store.set('activeIndex', index);
      if (event.key === ' ' && store.context.typingRef.current) {
        // `useButton` skips Space activation for `role="option"` items when the keydown
        // is `defaultPrevented`, keeping typeahead spaces from committing a selection.
        event.preventDefault();
      }
    },
    onClick(event) {
      const isMouseClick = pointerTypeRef.current !== 'touch';
      const clickPointerType = event.nativeEvent.pointerType;
      const isVirtualMouseClick = isMouseClick && (0, _event.isVirtualClick)(event.nativeEvent) && (
      // Generic no-pointer `detail === 0` clicks stay tied to highlight state. Virtual
      // clicks that carry browser pointer data, including an empty string from assistive
      // technology, can activate unhighlighted items.
      clickPointerType !== undefined || highlighted);
      // With alignItemWithTrigger, opening can place an item under the cursor. Real mouse
      // clicks must start on the item, while virtual clicks represent explicit keyboard or
      // assistive technology activation. A filterable popup never covers the trigger, and a
      // screen reader cursor (Safari VoiceOver) presses options without highlighting them.
      const isInvalidMouseClick = !store.context.filterable && isMouseClick && !isVirtualMouseClick && !allowMouseSelectionRef.current;
      allowMouseSelectionRef.current = false;
      if (disabled || isInvalidMouseClick) {
        return;
      }
      commitSelection(event.nativeEvent);
    },
    onPointerEnter(event) {
      pointerTypeRef.current = event.pointerType;
    },
    onPointerMove(event) {
      if (event.pointerType === 'mouse' && event.buttons === 1) {
        const selection = store.context.selectionRef.current;
        selection.dragY += event.movementY;
        if (selection.dragY ** 2 >= 64) {
          selection.allowUnselectedMouseUp = true;
        }
      }
    },
    onPointerDown(event) {
      pointerTypeRef.current = event.pointerType;
      allowMouseSelectionRef.current = true;
      resetDragMovement();
    },
    onMouseUp(event) {
      resetDragMovement();
      if (disabled || pointerTypeRef.current === 'touch') {
        return;
      }

      // Regular clicks are committed by the click event.
      if (allowMouseSelectionRef.current) {
        return;
      }
      const selection = store.context.selectionRef.current;
      if (!(selected ? selection.allowSelectedMouseUp : selection.allowUnselectedMouseUp)) {
        return;
      }
      allowMouseSelectionRef.current = true;
      // Drag selection has no mousedown on the item. Focus it before the synthetic click so
      // arrow-key navigation continues from the selected item.
      if (!store.context.filterable) {
        itemRef.current?.focus({
          preventScroll: true
        });
      }
      // `detail: 1` and `pointerType: 'mouse'` mark this as a mouse-gesture click, so the
      // close isn't treated as a keyboard activation.
      if (itemRef.current) {
        (0, _dispatchClickWithModifiers.dispatchClickWithModifiers)(itemRef.current, event, {
          detail: 1,
          pointerType: 'mouse'
        });
      }
      allowMouseSelectionRef.current = false;
    }
  };
  const element = (0, _useRenderElement.useRenderElement)('div', componentProps, {
    ref: [buttonRef, forwardedRef, listItem.ref, itemRef],
    state,
    props: [itemProps, defaultProps, elementProps, getButtonProps]
  });
  const contextValue = React.useMemo(() => ({
    selected,
    index,
    textRef
  }), [selected, index, textRef]);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_SelectItemContext.SelectItemContext.Provider, {
    value: contextValue,
    children: element
  });
});

/**
 * An individual option in the select popup.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
if (process.env.NODE_ENV !== "production") SelectItemPlain.displayName = "SelectItemPlain";
const SelectItem = exports.SelectItem = /*#__PURE__*/React.memo(/*#__PURE__*/React.forwardRef(function SelectItem(props, forwardedRef) {
  const Item = (0, _SelectFilterContext.useSelectFilterImpl)()?.Item ?? SelectItemPlain;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(Item, {
    ...props,
    ref: forwardedRef
  });
}));
if (process.env.NODE_ENV !== "production") SelectItem.displayName = "SelectItem";