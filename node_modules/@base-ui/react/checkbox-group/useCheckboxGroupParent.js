"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useCheckboxGroupParent = useCheckboxGroupParent;
var React = _interopRequireWildcard(require("react"));
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _empty = require("@base-ui/utils/empty");
function hasSameValues(a, b) {
  return a === b || a.length === b.length && a.every(v => b.includes(v));
}
function useCheckboxGroupParent(params) {
  const {
    allValues = _empty.EMPTY_ARRAY,
    value,
    onValueChange
  } = params;

  // The last proposed value and the mixed selection the parent returns to, which the cycle
  // advances from.
  const lastChangeRef = React.useRef(null);
  const [changeCommit, forceRender] = React.useState({});
  const disabledStatesRef = React.useRef(new Map());

  // A `Map` rather than an object: checkbox values are consumer data, and a value like
  // `constructor` would otherwise read straight off `Object.prototype`.
  // Replace only the wrapper to rerender without cloning the growing registry.
  const [childIdsState, setChildIdsState] = React.useState(() => ({
    registry: new Map()
  }));
  const checked = value.length === allValues.length;
  const indeterminate = !checked && value.length > 0;
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    const lastChange = lastChangeRef.current;
    if (lastChange) {
      lastChange.stored ??= value;
    }
  }, [value, changeCommit]);
  const changeValue = (0, _useStableCallback.useStableCallback)((nextValue, mixed, eventDetails, from) => {
    onValueChange?.(nextValue, eventDetails);
    if (!eventDetails.isCanceled) {
      lastChangeRef.current = {
        proposed: nextValue,
        // A full selection isn't a mixed one to return to, even once `allValues` grows.
        mixed: mixed.length < allValues.length ? mixed : [],
        from
      };
      // Commits even when the handler ignores the change, so a later `value` isn't read back
      // as what it stored.
      forceRender({});
    }
  });
  const registerChildId = (0, _useStableCallback.useStableCallback)((childValue, childId) => {
    const childIds = childIdsState.registry;
    childIds.set(childValue, (childIds.get(childValue) ?? _empty.EMPTY_ARRAY).concat(childId));
    setChildIdsState({
      registry: childIds
    });
    return () => {
      const nextIds = (childIds.get(childValue) ?? _empty.EMPTY_ARRAY).filter(id => id !== childId);
      if (nextIds.length === 0) {
        childIds.delete(childValue);
      } else {
        childIds.set(childValue, nextIds);
      }
      setChildIdsState({
        registry: childIds
      });
    };
  });
  const getParentProps = React.useCallback(indeterminateProp => ({
    indeterminate,
    checked,
    // Children report their own rendered id, so a custom `id` survives and no unmounted
    // element is named.
    'aria-controls': allValues.flatMap(v => childIdsState.registry.get(v) ?? _empty.EMPTY_ARRAY).join(' ') || undefined,
    onCheckedChange(_, eventDetails) {
      // Restart the cycle from a value set from outside, or from a partial selection only the
      // parent's `indeterminate` prop knows about, as with a nested group.
      let lastChange = lastChangeRef.current;
      if (indeterminateProp && !indeterminate || !lastChange?.stored || !hasSameValues(value, lastChange.stored) && !hasSameValues(value, lastChange.proposed)) {
        lastChange = null;
      }
      const mixed = lastChange?.mixed ?? value;
      // Retry a parent change if the handler kept the same selection, even in a new array.
      const proposed = lastChange && (!lastChange.from || !hasSameValues(value, lastChange.from)) ? lastChange.proposed : value;

      // Disabled children keep their current state while enabled children cycle through all,
      // none, and the remembered mixed selection.
      const disabledStates = disabledStatesRef.current;
      const proposedSet = new Set(proposed);
      const mixedSet = new Set(mixed);
      const isProposed = v => proposedSet.has(v);
      const isMixed = v => mixedSet.has(v);
      const enabled = allValues.filter(v => !disabledStates.get(v));
      const allChecked = enabled.every(isProposed);
      const restoreMixed = !allChecked && !enabled.some(isProposed) && enabled.some(isMixed);
      const next = allValues.filter(v => disabledStates.get(v) ? value.includes(v) : !allChecked && (!restoreMixed || isMixed(v)));
      // The mixed selection keeps its own order, which a form may compare with the initial value.
      const nextValue = next.length === mixed.length && next.every(isMixed) ? mixed : next;
      changeValue(nextValue, mixed, eventDetails, value);
    }
  }), [allValues, changeValue, checked, childIdsState, indeterminate, value]);
  const getChildProps = React.useCallback(childValue => ({
    checked: value.includes(childValue),
    onCheckedChange(nextChecked, eventDetails) {
      const newValue = value.slice();
      if (nextChecked) {
        newValue.push(childValue);
      } else {
        newValue.splice(newValue.indexOf(childValue), 1);
      }
      changeValue(newValue, newValue, eventDetails);
    }
  }), [changeValue, value]);
  return React.useMemo(() => ({
    getParentProps,
    getChildProps,
    registerChildId,
    disabledStatesRef
  }), [getParentProps, getChildProps, registerChildId]);
}