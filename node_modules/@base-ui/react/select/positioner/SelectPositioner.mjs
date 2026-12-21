'use client';

import * as React from 'react';
import { EMPTY_ARRAY } from '@base-ui/utils/empty';
import { inertValue } from '@base-ui/utils/inertValue';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useSelectRootContext, useSelectSelectionContext } from "../root/SelectRootContext.mjs";
import { CompositeList } from "../../internals/composite/list/CompositeList.mjs";
import { useAnchorPositioning } from "../../internals/useAnchorPositioning.mjs";
import { SelectPositionerContext } from "./SelectPositionerContext.mjs";
import { InternalBackdrop } from "../../utils/popups/InternalBackdrop.mjs";
import { DROPDOWN_COLLISION_AVOIDANCE } from "../../internals/constants.mjs";
import { clearStyles } from "../popup/utils.mjs";
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { compareItemEquality, findItemIndex, findSelectionIndex } from "../../internals/itemEquality.mjs";
import { usePositioner } from "../../utils/popups/positioning/usePositioner.mjs";
import { useAnchoredPopupScrollLock } from "../../utils/popups/useAnchoredPopupScrollLock.mjs";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const FIXED = {
  position: 'fixed'
};

/**
 * Positions the select popup.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Select](https://base-ui.com/react/components/select)
 */
export const SelectPositioner = /*#__PURE__*/React.forwardRef(function SelectPositioner(componentProps, forwardedRef) {
  const {
    anchor,
    className,
    render,
    // `useAnchorPositioning` applies the same defaults to the undefined values; the names
    // remain destructured to exclude the props from `elementProps`.
    positionMethod,
    side,
    align,
    sideOffset,
    alignOffset,
    collisionBoundary,
    collisionPadding,
    arrowPadding,
    sticky,
    disableAnchorTracking,
    alignItemWithTrigger: alignItemWithTriggerProp = true,
    collisionAvoidance = DROPDOWN_COLLISION_AVOIDANCE,
    style,
    ...elementProps
  } = componentProps;
  const store = useSelectRootContext();
  const selection = useSelectSelectionContext();

  // A filterable popup holds an input above the list, so it never overlaps the trigger.
  const {
    filterable
  } = store.context;
  const alignItemWithTrigger = !filterable && alignItemWithTriggerProp;
  const open = store.useState('open');
  const mounted = store.useState('mounted');
  const modal = store.useState('modal');
  const openMethod = store.useState('openMethod');
  const instantType = store.useState('instantType');
  const positionerElement = store.useState('positionerElement');
  const triggerElement = store.useState('triggerElement');
  const transitionStatus = store.useState('transitionStatus');
  const [controlledAlignItemWithTrigger, setControlledAlignItemWithTrigger] = React.useState(alignItemWithTrigger);
  const alignItemWithTriggerActive = mounted && controlledAlignItemWithTrigger && openMethod !== 'touch';
  if (!mounted && controlledAlignItemWithTrigger !== alignItemWithTrigger) {
    setControlledAlignItemWithTrigger(alignItemWithTrigger);
  }
  React.useImperativeHandle(store.context.alignItemWithTriggerActiveRef, () => alignItemWithTriggerActive);
  useAnchoredPopupScrollLock((alignItemWithTriggerActive || modal) && open, openMethod === 'touch', positionerElement, triggerElement);
  const positioning = useAnchorPositioning({
    anchor,
    interactionStore: store,
    positionMethod,
    mounted,
    side,
    sideOffset,
    align,
    alignOffset,
    arrowPadding,
    collisionBoundary,
    collisionPadding,
    sticky,
    disableAnchorTracking: disableAnchorTracking ?? alignItemWithTriggerActive,
    collisionAvoidance,
    keepMounted: true
  });
  const renderedSide = alignItemWithTriggerActive ? 'none' : positioning.side;
  const positionerStyles = alignItemWithTriggerActive ? FIXED : positioning.positionerStyles;
  const state = {
    open,
    side: renderedSide,
    align: positioning.align,
    anchorHidden: positioning.anchorHidden,
    instant: instantType
  };
  useIsoLayoutEffect(() => {
    store.set('popupSide', positioning.side);
  }, [store, positioning.side]);
  const setPositionerElement = store.useStateSetter('positionerElement');
  const element = usePositioner(componentProps, state, {
    styles: positionerStyles,
    transitionStatus,
    props: elementProps,
    refs: [forwardedRef, setPositionerElement],
    hidden: !mounted,
    inert: !open
  });
  const {
    valuesRef,
    itemTextRefsRef
  } = store.context;
  const setItemValues = store.useStateSetter('itemValues');
  const itemElementsRef = React.useRef(EMPTY_ARRAY);
  const onMapChange = useStableCallback(map => {
    const previousValues = store.state.itemValues;
    const previousElements = itemElementsRef.current;
    const elements = [...map.keys()];
    itemElementsRef.current = elements;
    // The list also republishes when only an item's value changes, such as a value object
    // recreated on every render. Removal and layout depend on the item elements alone.
    const elementsChanged = previousElements.length !== elements.length || elements.some((element, index) => element !== previousElements[index]);
    // Select items are indexed automatically, so the map holds them in list order.
    const publishedItems = [...map.values()];
    const itemValues = publishedItems.map(item => item.value);
    const itemTextRefs = publishedItems.map(item => item.textRef);

    // `selection` is this render's value: the store's copy syncs after this layout effect.
    const {
      value,
      multiple
    } = selection;
    const {
      isItemEqualToValue
    } = store.context;
    const isNewItem = (itemValue, index) => index >= previousValues.length || !compareItemEquality(itemValue, previousValues[index], isItemEqualToValue);
    const itemsChanged = previousValues.length !== itemValues.length || itemValues.some(isNewItem);
    // An item that newly holds the current value takes the selected index, as when the
    // selected option mounts after the value changed. Items that were already there keep it,
    // so a selection or a controlled change while open doesn't move list navigation.
    const selectsNewItem = itemValues.some((itemValue, index) => isNewItem(itemValue, index) && findSelectionIndex([itemValue], value, isItemEqualToValue, multiple) !== null);
    valuesRef.current = itemValues;
    itemTextRefsRef.current = itemTextRefs;
    if (selectsNewItem) {
      store.update({
        itemValues,
        selectionAnchor: value
      });
    } else if (itemsChanged) {
      setItemValues(itemValues);
    }
    store.context.syncHighlight();

    // Filtering unmounts options without removing them from the select: the value stays, and
    // `Select.Value` resolves its label from `items` rather than from a mounted option.
    if (filterable) {
      return;
    }

    // Removing the selected items resets the value. The first publish of a mount only
    // reports the items that are there.
    const itemsRemoved = elementsChanged && previousElements.length !== 0;
    if (itemsRemoved) {
      const eventDetails = createChangeEventDetails(REASONS.none);
      const hasItem = itemValue => findItemIndex(itemValues, itemValue, isItemEqualToValue) !== -1;
      if (!multiple && value != null && !hasItem(value)) {
        const initialSelectedValue = store.context.initialValueRef.current;
        const nextValue = initialSelectedValue != null && hasItem(initialSelectedValue) ? initialSelectedValue : null;
        store.context.setValue(nextValue, eventDetails);
      }
      if (multiple && Array.isArray(value)) {
        const nextValue = value.filter(hasItem);
        if (nextValue.length !== value.length) {
          store.context.setValue(nextValue, eventDetails);
        }
      }
    }
    if (elementsChanged && open && alignItemWithTriggerActive) {
      store.update({
        scrollUpArrowVisible: false,
        scrollDownArrowVisible: false
      });
      const stylesToClear = {
        height: ''
      };
      clearStyles(positionerElement, stylesToClear);
      clearStyles(store.context.popupRef.current, stylesToClear);
    }
  });

  // The list doesn't publish when it unmounts with this positioner, so the items it published
  // are cleared here.
  useIsoLayoutEffect(() => () => {
    valuesRef.current = EMPTY_ARRAY;
    itemTextRefsRef.current = EMPTY_ARRAY;
    itemElementsRef.current = EMPTY_ARRAY;
    setItemValues(EMPTY_ARRAY);
  }, [valuesRef, itemTextRefsRef, setItemValues]);
  const contextValue = React.useMemo(() => ({
    ...positioning,
    side: renderedSide,
    alignItemWithTriggerActive,
    setControlledAlignItemWithTrigger
  }), [positioning, renderedSide, alignItemWithTriggerActive, setControlledAlignItemWithTrigger]);
  return /*#__PURE__*/_jsx(CompositeList, {
    elementsRef: store.context.listRef,
    labelsRef: store.context.labelsRef,
    onMapChange: onMapChange,
    children: /*#__PURE__*/_jsxs(SelectPositionerContext.Provider, {
      value: contextValue,
      children: [mounted && modal && /*#__PURE__*/_jsx(InternalBackdrop, {
        inert: inertValue(!open),
        cutout: triggerElement
      }), element]
    })
  });
});
if (process.env.NODE_ENV !== "production") SelectPositioner.displayName = "SelectPositioner";