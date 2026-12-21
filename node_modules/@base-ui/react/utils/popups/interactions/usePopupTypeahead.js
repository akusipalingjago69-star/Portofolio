"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.usePopupTypeahead = usePopupTypeahead;
var React = _interopRequireWildcard(require("react"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _useTypeahead = require("./useTypeahead");
/**
 * Typeahead for a popup and its trigger. While the popup is open, typing keys don't reach other
 * handlers. The typing session continues while focus moves between the trigger and the popup, and
 * resets when the popup opens or closes.
 * @see https://floating-ui.com/docs/useTypeahead
 */
function usePopupTypeahead(store, props) {
  const {
    listRef,
    activeIndex,
    enabled = true,
    selectedIndex = null,
    ...typeaheadProps
  } = props;
  const open = store.useState('open');
  const {
    onKeyDown,
    endSession,
    reset
  } = (0, _useTypeahead.useTypeahead)({
    ...typeaheadProps,
    selectedIndex,
    getActiveIndex: () => activeIndex,
    getLabel: index => listRef.current[index],
    getCount: () => listRef.current.length,
    stopTypingKeys: open
  });
  const onBlur = (0, _useStableCallback.useStableCallback)(event => {
    const next = event.relatedTarget;
    const currentDomReferenceElement = store.select('anchorElement');
    const currentFloatingElement = store.select('positionerElement');
    const withinComposite = (0, _shadowDom.contains)(currentDomReferenceElement, next) || (0, _shadowDom.contains)(currentFloatingElement, next);

    // Keep the session if focus moves within the composite (reference <-> floating).
    if (withinComposite) {
      return;
    }

    // End the current typing session when focus leaves the composite entirely.
    endSession();
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!open && selectedIndex !== null) {
      return;
    }
    reset();
  }, [open, selectedIndex, reset]);
  const sharedProps = React.useMemo(() => ({
    onKeyDown,
    onBlur
  }), [onKeyDown, onBlur]);
  return React.useMemo(() => enabled ? {
    reference: sharedProps,
    floating: sharedProps
  } : {}, [enabled, sharedProps]);
}