"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.TooltipTrigger = void 0;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
var _dom = require("@floating-ui/utils/dom");
var _fastHooks = require("@base-ui/utils/fastHooks");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _useValueAsRef = require("@base-ui/utils/useValueAsRef");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _TooltipRootContext = require("../root/TooltipRootContext");
var _popupStateMapping = require("../../utils/popups/popupStateMapping");
var _useRenderElement = require("../../internals/useRenderElement");
var _usePopupHandleStore = require("../../utils/popups/usePopupHandleStore");
var _popupStoreUtils = require("../../utils/popups/popupStoreUtils");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _TooltipProviderContext = require("../provider/TooltipProviderContext");
var _safePolygon = require("../../utils/popups/interactions/safePolygon");
var _useFocus = require("../../utils/popups/interactions/useFocus");
var _useHoverTriggerInteraction = require("../../utils/popups/interactions/useHoverTriggerInteraction");
var _event = require("../../utils/popups/event");
var _createBaseUIEventDetails = require("../../internals/createBaseUIEventDetails");
var _reasons = require("../../internals/reasons");
var _hoverIntent = require("../../utils/popups/interactions/hoverIntent");
var TooltipTriggerDataAttributes = _interopRequireWildcard(require("./TooltipTriggerDataAttributes"));
var _constants = require("../utils/constants");
const TOOLTIP_TRIGGER_IDENTIFIER = 'data-base-ui-tooltip-trigger';
function getTargetElement(event) {
  const target = (0, _shadowDom.getTarget)(event);
  return (0, _dom.isElement)(target) ? target : null;
}

/**
 * An element to attach the tooltip to.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Tooltip](https://base-ui.com/react/components/tooltip)
 */
const TooltipTrigger = exports.TooltipTrigger = (0, _fastHooks.fastComponentRef)(function TooltipTrigger(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    handle,
    payload,
    disabled: disabledProp,
    delay,
    closeOnClick = true,
    closeDelay,
    id: idProp,
    ...elementProps
  } = componentProps;
  const rootStore = (0, _TooltipRootContext.useTooltipRootContext)(true);
  const handleStore = (0, _usePopupHandleStore.usePopupHandleStore)(handle);
  const store = handleStore ?? rootStore;
  if (!store) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(82, "<Tooltip.Trigger> must be either used within a <Tooltip.Root> component or provided with a handle.") : (0, _formatErrorMessage2.default)(82));
  }
  const thisTriggerId = (0, _useBaseUiId.useBaseUiId)(idProp);
  const isTriggerActive = store.useState('isTriggerActive', thisTriggerId);
  const isOpenedByThisTrigger = store.useState('isOpenedByTrigger', thisTriggerId);
  const triggerElementRef = React.useRef(null);
  const {
    registerTrigger,
    isMountedByThisTrigger
  } = (0, _popupStoreUtils.useTriggerDataForwarding)(thisTriggerId, triggerElementRef, store, {
    payload,
    closeOnClick,
    closeDelay: closeDelay ?? 0
  });
  const group = (0, _TooltipProviderContext.useTooltipDelayGroup)(store, isOpenedByThisTrigger);
  const hoverIntent = (0, _hoverIntent.getHoverIntent)(store);
  const rootDisabled = store.useState('disabled');
  const disabled = disabledProp || rootDisabled;
  const disabledRef = (0, _useValueAsRef.useValueAsRef)(disabled);
  const trackCursorAxis = store.useState('trackCursorAxis');
  const disableHoverablePopup = store.useState('disableHoverablePopup');
  const isNestedTriggerHoveredRef = React.useRef(false);
  const nestedTriggerOpenTimeout = (0, _useTimeout.useTimeout)();
  // Local copy so it can be cleared on mouseLeave without resetting the hover hook's own pointerType.
  const pointerTypeRef = React.useRef(undefined);
  function getOpenDelay() {
    // Adjacent tooltips open instantly while the group is active.
    if (group !== _TooltipProviderContext.DEFAULT_DELAY_GROUP && group.current) {
      return 0;
    }
    return delay ?? group.delay ?? _constants.OPEN_DELAY;
  }
  function isEnabledNestedTriggerTarget(target) {
    const triggerEl = triggerElementRef.current;
    const nearestTrigger = (0, _shadowDom.closest)(target, `[${TOOLTIP_TRIGGER_IDENTIFIER}]`);
    // `contains` is false when either element is missing.
    return nearestTrigger !== triggerEl && (0, _shadowDom.contains)(triggerEl, nearestTrigger);
  }
  const hoverProps = (0, _useHoverTriggerInteraction.useHoverTriggerInteraction)(store, {
    enabled: !disabled,
    mouseOnly: true,
    move: false,
    handleClose: !disableHoverablePopup && trackCursorAxis !== 'both' ? (0, _safePolygon.safePolygon)() : null,
    restMs: getOpenDelay,
    delay: () => ({
      close: closeDelay ?? group.closeDelay
    }),
    triggerElementRef,
    isActiveTrigger: isTriggerActive,
    shouldOpen() {
      return !isNestedTriggerHoveredRef.current;
    }
  });
  const focusProps = (0, _useFocus.useFocus)(store, {
    enabled: !disabled
  }).reference;
  const handleNestedTriggerHover = event => {
    const wasNestedTriggerHovered = isNestedTriggerHoveredRef.current;
    const target = getTargetElement(event);
    const nestedTriggerHovered = isEnabledNestedTriggerTarget(target);
    const triggerEl = triggerElementRef.current;
    isNestedTriggerHoveredRef.current = nestedTriggerHovered;
    if (nestedTriggerHovered) {
      hoverIntent.cancelPendingOpen();
      nestedTriggerOpenTimeout.clear();

      // Only close hover-opened parents. Focus/click-like opens remain owned by
      // their original interaction and should not be clobbered by nested hover.
      if (store.select('open') && store.select('lastOpenChangeReason') === _reasons.REASONS.triggerHover) {
        store.setOpen(false, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.triggerHover, event));
      }
      return;
    }
    if (wasNestedTriggerHovered && triggerEl && (0, _shadowDom.contains)(triggerEl, target) && !disabledRef.current && !store.select('open') &&
    // Match the hover hook's non-strict mouse fallback for mouse-only event sequences.
    (0, _event.isMouseLikePointerType)(pointerTypeRef.current)) {
      const open = () => {
        if (!isNestedTriggerHoveredRef.current && !disabledRef.current && !store.select('open')) {
          store.setOpen(true, (0, _createBaseUIEventDetails.createChangeEventDetails)(_reasons.REASONS.triggerHover, event, triggerEl));
        }
      };
      const openDelay = getOpenDelay();

      // With `move: false`, the hover hook only listens to mouseenter/mouseleave
      // on the parent trigger. Leaving a nested child for the parent area fires
      // no event the hook can react to, so reopen locally.
      if (openDelay === 0) {
        nestedTriggerOpenTimeout.clear();
        open();
      } else {
        nestedTriggerOpenTimeout.start(openDelay, open);
      }
    }
  };
  const rootTriggerProps = store.useState('appliedTriggerProps', isMountedByThisTrigger || trackCursorAxis !== 'none');
  const state = {
    open: isOpenedByThisTrigger
  };
  const element = (0, _useRenderElement.useRenderElement)('button', componentProps, {
    state,
    ref: [forwardedRef, registerTrigger, triggerElementRef],
    props: [hoverProps, focusProps, rootTriggerProps, {
      onMouseOver(event) {
        handleNestedTriggerHover(event.nativeEvent);
      },
      onFocus(event) {
        if (isEnabledNestedTriggerTarget(getTargetElement(event.nativeEvent))) {
          event.preventBaseUIHandler();
        }
      },
      onMouseLeave() {
        isNestedTriggerHoveredRef.current = false;
        nestedTriggerOpenTimeout.clear();
        pointerTypeRef.current = undefined;
      },
      onPointerEnter(event) {
        pointerTypeRef.current = event.pointerType;
      },
      onPointerDown(event) {
        pointerTypeRef.current = event.pointerType;
        store.set('closeOnClick', closeOnClick);
        if (closeOnClick && !store.select('open')) {
          store.cancelPendingOpen(event.nativeEvent);
        }
      },
      onClick(event) {
        if (closeOnClick && !store.select('open')) {
          store.cancelPendingOpen(event.nativeEvent);
        }
      },
      id: thisTriggerId,
      [TooltipTriggerDataAttributes.triggerDisabled]: disabled ? '' : undefined,
      [TOOLTIP_TRIGGER_IDENTIFIER]: disabled ? undefined : ''
    }, elementProps],
    stateAttributesMapping: _popupStateMapping.triggerOpenStateMapping
  });
  return element;
});
if (process.env.NODE_ENV !== "production") TooltipTrigger.displayName = "TooltipTrigger";