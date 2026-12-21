'use client';

import * as React from 'react';
import { useRefWithInit } from '@base-ui/utils/useRefWithInit';
import { useControlled } from '@base-ui/utils/useControlled';
import { EMPTY_ARRAY } from '@base-ui/utils/empty';
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { ListboxRootContext } from "./ListboxRootContext.mjs";
import { ListboxStore } from "../store.mjs";
import { getSelectedValueSet } from "../utils/listSelection.mjs";
import { useHighlightChangeNotifier } from "../utils/useHighlightChangeNotifier.mjs";

/**
 * Groups all parts of the listbox.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export function ListboxRoot(props) {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    disabled = false,
    multiple: multipleProp = false,
    activateOnFocus = false,
    orientation = 'vertical',
    onItemHighlighted,
    children
  } = props;
  const generatedId = useBaseUiId();
  const multiple = multipleProp !== false;

  // The value of an empty selection. An uncontrolled listbox keeps the one it started with as its
  // default, since the default must not change with `multiple`.
  const initialEmptyValue = useRefWithInit(() => multiple ? EMPTY_ARRAY : null).current;

  // `value` keeps the public shape: a single value, or an array when `multiple` is set.
  const [value, setValueUnwrapped] = useControlled({
    controlled: valueProp,
    default: defaultValue ?? initialEmptyValue,
    name: 'Listbox',
    state: 'value'
  });

  // An uncontrolled value changes shape with `multiple`: a single value becomes the only selected
  // one, and the first of the selected values stays selected.
  const [previousMultiple, setPreviousMultiple] = React.useState(multiple);
  if (previousMultiple !== multiple) {
    setPreviousMultiple(multiple);
    if (valueProp === undefined) {
      if (multiple) {
        setValueUnwrapped(value == null ? EMPTY_ARRAY : [value]);
      } else if (Array.isArray(value)) {
        setValueUnwrapped(() => value[0] ?? null);
      }
    }
  }

  // Internally, selection is always tracked as an array of selected values.
  const selectedValues = React.useMemo(() => {
    if (multiple) {
      return Array.isArray(value) ? value : EMPTY_ARRAY;
    }
    // `null` is a value an item can have, as in Select, so it's selected while the value is
    // `null`. It's also the value when nothing is selected.
    return [value];
  }, [value, multiple]);
  const rootState = {
    id: generatedId,
    multiple: multipleProp,
    value: selectedValues,
    activateOnFocus,
    orientation,
    disabled
  };
  const store = useRefWithInit(() => new ListboxStore(rootState)).current;

  // Parts report the next selection as an array; convert it to the public shape.
  store.useContextCallback('setValue', (nextSelectedValues, eventDetails) => {
    // Nothing changes when the selection is the same, such as selecting all items twice.
    if (isSameSelection(nextSelectedValues, store.state.value)) {
      return;
    }
    const nextValue = multiple ? nextSelectedValues : nextSelectedValues[0] ?? null;
    onValueChange?.(nextValue, eventDetails);
    if (eventDetails.isCanceled) {
      return;
    }

    // A function can itself be an item value.
    setValueUnwrapped(() => nextValue);
  });
  store.useSyncedValues(rootState);
  useHighlightChangeNotifier({
    store,
    onItemHighlighted
  });
  return /*#__PURE__*/_jsx(ListboxRootContext.Provider, {
    value: store,
    children: children
  });
}
/** Whether two selections hold the same values, in any order. */
function isSameSelection(a, b) {
  if (a === b) {
    return true;
  }
  if (a.length !== b.length) {
    return false;
  }
  const selected = getSelectedValueSet(b);
  return a.every(value => selected.has(value));
}