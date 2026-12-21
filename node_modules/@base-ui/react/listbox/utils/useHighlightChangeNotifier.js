"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useHighlightChangeNotifier = useHighlightChangeNotifier;
var React = _interopRequireWildcard(require("react"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _store = require("../store");
/**
 * Calls `onItemHighlighted` when the highlighted item changes.
 *
 * Resolves the highlighted item's value and derives the reason from the event recorded by the store.
 */
function useHighlightChangeNotifier(params) {
  const {
    store,
    onItemHighlighted
  } = params;
  const notify = (0, _useStableCallback.useStableCallback)((index, value) => {
    if (!onItemHighlighted) {
      return;
    }
    const event = store.context.highlightEvent;
    const reason = event?.type === 'keydown' ? _reasons.REASONS.keyboard : _reasons.REASONS.none;
    onItemHighlighted(value, (0, _createBaseUIEventDetails.createGenericEventDetails)(reason, event, {
      index
    }));
  });

  // Nothing is highlighted at position `-1`, which has no value.
  const lastReportedRef = React.useRef({
    index: -1,
    value: undefined
  });

  // A layout effect, so a highlight made by a layout effect outside the listbox is reported. The
  // highlighted item is tracked without a listener too, so one added later starts from it.
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    // `settled` is `false` while rendered items may be registering, when the highlighted position
    // can briefly have no item.
    function report(settled) {
      let index = (0, _store.getHighlightedIndex)(store.state) ?? -1;
      const last = lastReportedRef.current;
      // The collection can change before focus follows the item to its new index.
      // Wait for registration to settle before reporting a new value at the same index.
      if (!settled && index === last.index) {
        return;
      }
      if (index !== -1 && !store.hasItemAt(index)) {
        if (!settled) {
          return;
        }
        // The tab stop stays on a position after its item is removed, but nothing is highlighted.
        index = -1;
      }
      const value = store.getValueAt(index);
      // The item at a position can change without the position changing, so the value is compared
      // too.
      if (index === last.index && Object.is(value, last.value)) {
        return;
      }
      lastReportedRef.current = {
        index,
        value
      };
      notify(index, value);
    }

    // An item highlighted earlier in this commit, such as by a layout effect inside the listbox.
    report(true);
    store.context.reportHighlightedItem = () => report(true);
    const unsubscribe = store.subscribe(() => report(false));
    return () => {
      unsubscribe();
      store.context.reportHighlightedItem = undefined;
    };
  }, [store, notify]);
}