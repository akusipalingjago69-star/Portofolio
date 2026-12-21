"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ListboxRoot = ListboxRoot;
var React = _interopRequireWildcard(require("react"));
var _useRefWithInit = require("@base-ui/utils/useRefWithInit");
var _useControlled = require("@base-ui/utils/useControlled");
var _empty = require("@base-ui/utils/empty");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _ListboxRootContext = require("./ListboxRootContext");
var _store = require("../store");
var _listSelection = require("../utils/listSelection");
var _useHighlightChangeNotifier = require("../utils/useHighlightChangeNotifier");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Groups all parts of the listbox.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */function ListboxRoot(props) {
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
  const generatedId = (0, _useBaseUiId.useBaseUiId)();
  const multiple = multipleProp !== false;

  // The value of an empty selection. An uncontrolled listbox keeps the one it started with as its
  // default, since the default must not change with `multiple`.
  const initialEmptyValue = (0, _useRefWithInit.useRefWithInit)(() => multiple ? _empty.EMPTY_ARRAY : null).current;

  // `value` keeps the public shape: a single value, or an array when `multiple` is set.
  const [value, setValueUnwrapped] = (0, _useControlled.useControlled)({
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
        setValueUnwrapped(value == null ? _empty.EMPTY_ARRAY : [value]);
      } else if (Array.isArray(value)) {
        setValueUnwrapped(() => value[0] ?? null);
      }
    }
  }

  // Internally, selection is always tracked as an array of selected values.
  const selectedValues = React.useMemo(() => {
    if (multiple) {
      return Array.isArray(value) ? value : _empty.EMPTY_ARRAY;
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
  const store = (0, _useRefWithInit.useRefWithInit)(() => new _store.ListboxStore(rootState)).current;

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
  (0, _useHighlightChangeNotifier.useHighlightChangeNotifier)({
    store,
    onItemHighlighted
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_ListboxRootContext.ListboxRootContext.Provider, {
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
  const selected = (0, _listSelection.getSelectedValueSet)(b);
  return a.every(value => selected.has(value));
}