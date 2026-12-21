"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useHoverTriggerInteraction = useHoverTriggerInteraction;
var React = _interopRequireWildcard(require("react"));
var _addEventListener = require("@base-ui/utils/addEventListener");
var _mergeCleanups = require("@base-ui/utils/mergeCleanups");
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _useValueAsRef = require("@base-ui/utils/useValueAsRef");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _dom = require("@floating-ui/utils/dom");
var _reasons = require("../../../internals/reasons");
var _hoverIntent = require("./hoverIntent");
const EMPTY_REF = {
  current: null
};

/**
 * Provides hover interactions that should be attached to trigger elements.
 */
function useHoverTriggerInteraction(store, props = {}) {
  const {
    enabled = true,
    delay = 0,
    handleClose = null,
    mouseOnly = false,
    restMs = 0,
    move = true,
    triggerElementRef = EMPTY_REF,
    isActiveTrigger = true,
    getHandleCloseContext,
    shouldOpen: shouldOpenProp,
    guardStaleOpen = false
  } = props;
  const {
    events
  } = store.context;
  const intent = (0, _hoverIntent.getHoverIntent)(store);
  const isHoverCloseActiveRef = React.useRef(false);
  const handleCloseRef = (0, _useValueAsRef.useValueAsRef)(handleClose);
  const delayRef = (0, _useValueAsRef.useValueAsRef)(delay);
  const restMsRef = (0, _useValueAsRef.useValueAsRef)(restMs);
  const enabledRef = (0, _useValueAsRef.useValueAsRef)(enabled);
  const shouldOpenRef = (0, _useValueAsRef.useValueAsRef)(shouldOpenProp);
  const checkShouldOpen = (0, _useStableCallback.useStableCallback)(() => {
    return shouldOpenRef.current?.() !== false;
  });
  if (isActiveTrigger) {
    // eslint-disable-next-line no-underscore-dangle
    intent.handleCloseOptions = handleClose?.__options;
  }

  // Clears the timers and the safe polygon when the trigger unmounts or moves to another store,
  // such as a detached trigger moving from its handle's fallback store to the Root's.
  React.useEffect(() => () => {
    intent.cancelPendingOpen();
    intent.stopSafePolygon();
  }, [intent]);

  // When closing before opening, clear the delay timeouts to cancel it
  // from showing.
  React.useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    function onOpenChangeLocal(details) {
      if (!details.open) {
        isHoverCloseActiveRef.current = details.reason === _reasons.REASONS.triggerHover;
        intent.cancel();
      } else {
        isHoverCloseActiveRef.current = false;
      }
    }
    events.on('openChange', onOpenChangeLocal);
    return () => {
      events.off('openChange', onOpenChangeLocal);
    };
  }, [enabled, events, intent]);
  React.useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const trigger = triggerElementRef.current ?? (isActiveTrigger ? store.select('anchorElement') : null);
    if (!(0, _dom.isElement)(trigger)) {
      return undefined;
    }
    const options = {
      delay: delayRef,
      restMs: restMsRef,
      handleClose: handleCloseRef,
      enabled: enabledRef,
      isHoverCloseActive: isHoverCloseActiveRef,
      triggerElementRef,
      mouseOnly,
      shouldOpen: checkShouldOpen,
      getHandleCloseContext
    };
    function onMouseEnter(event) {
      intent.onTriggerMouseEnter(event, options);
    }
    function onMouseLeave(event) {
      intent.onTriggerMouseLeave(event, options);
    }

    // Backup cancellation for Chrome's dropped `mouseleave` — see `guardStaleOpen`.
    function onMouseOut(event) {
      if ((0, _shadowDom.contains)(trigger, event.relatedTarget)) {
        return; // moved within the trigger's own subtree
      }
      intent.cancelPendingOpen();
    }
    return (0, _mergeCleanups.mergeCleanups)(move && (0, _addEventListener.addEventListener)(trigger, 'mousemove', onMouseEnter, {
      once: true
    }), (0, _addEventListener.addEventListener)(trigger, 'mouseenter', onMouseEnter), (0, _addEventListener.addEventListener)(trigger, 'mouseleave', onMouseLeave), guardStaleOpen && (0, _addEventListener.addEventListener)(trigger, 'mouseout', onMouseOut));
  }, [delayRef, store, enabled, handleCloseRef, intent, isActiveTrigger, mouseOnly, move, restMsRef, triggerElementRef, enabledRef, getHandleCloseContext, checkShouldOpen, guardStaleOpen]);
  return React.useMemo(() => {
    if (!enabled) {
      return undefined;
    }
    function setPointerRef(event) {
      intent.pointerType = event.pointerType;
    }
    return {
      onPointerDown: setPointerRef,
      onPointerEnter: setPointerRef,
      onMouseMove(event) {
        intent.onTriggerMouseMove(event, {
          restMs: restMsRef,
          mouseOnly,
          shouldOpen: checkShouldOpen
        });
      }
    };
  }, [enabled, intent, mouseOnly, restMsRef, checkShouldOpen]);
}