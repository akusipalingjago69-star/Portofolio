"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PopoverTrigger = void 0;
var _formatErrorMessage2 = _interopRequireDefault(require("@base-ui/utils/formatErrorMessage"));
var React = _interopRequireWildcard(require("react"));
var _useStableCallback = require("@base-ui/utils/useStableCallback");
var _fastHooks = require("@base-ui/utils/fastHooks");
var _PopoverRootContext = require("../root/PopoverRootContext");
var _useButton = require("../../internals/use-button/useButton");
var _popupStateMapping = require("../../utils/popups/popupStateMapping");
var _useRenderElement = require("../../internals/useRenderElement");
var _constants = require("../../internals/constants");
var _safePolygon = require("../../utils/popups/interactions/safePolygon");
var _useClick = require("../../utils/popups/interactions/useClick");
var _useHoverTriggerInteraction = require("../../utils/popups/interactions/useHoverTriggerInteraction");
var _constants2 = require("../utils/constants");
var _useBaseUiId = require("../../internals/useBaseUiId");
var _FocusGuard = require("../../utils/popups/focus/FocusGuard");
var _popupStoreUtils = require("../../utils/popups/popupStoreUtils");
var _usePopupHandleStore = require("../../utils/popups/usePopupHandleStore");
var _useTriggerFocusGuards = require("../../utils/popups/useTriggerFocusGuards");
var _useOpenInteractionType = require("../../utils/popups/interactions/useOpenInteractionType");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * A button that opens the popover.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Popover](https://base-ui.com/react/components/popover)
 */const PopoverTrigger = exports.PopoverTrigger = (0, _fastHooks.fastComponentRef)(function PopoverTrigger(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    disabled = false,
    nativeButton = true,
    handle,
    payload,
    openOnHover = false,
    delay = _constants2.OPEN_DELAY,
    closeDelay = 0,
    id: idProp,
    ...elementProps
  } = componentProps;
  const rootStore = (0, _PopoverRootContext.usePopoverRootContext)(true);
  const handleStore = (0, _usePopupHandleStore.usePopupHandleStore)(handle);
  const store = handleStore ?? rootStore;
  if (!store) {
    throw new Error(process.env.NODE_ENV !== "production" ? (0, _formatErrorMessage2.default)(74, "<Popover.Trigger> must be either used within a <Popover.Root> component or provided with a handle.") : (0, _formatErrorMessage2.default)(74));
  }
  const thisTriggerId = (0, _useBaseUiId.useBaseUiId)(idProp);
  const isTriggerActive = store.useState('isTriggerActive', thisTriggerId);
  const isOpenedByThisTrigger = store.useState('isOpenedByTrigger', thisTriggerId);
  const popupId = store.useState('triggerPopupId', thisTriggerId);
  const triggerElementRef = React.useRef(null);
  const {
    registerTrigger,
    isMountedByThisTrigger
  } = (0, _popupStoreUtils.useTriggerDataForwarding)(thisTriggerId, triggerElementRef, store, {
    payload,
    disabled,
    openOnHover,
    closeDelay
  });
  const isPressOpenedByThisTrigger = store.useState('isPressOpenedByTrigger', thisTriggerId);
  const isTouchPressOpen = store.useState('isTouchPressOpen', openOnHover);
  const hasFocusGuards = store.useState('hasTriggerFocusGuards', thisTriggerId);
  const hoverProps = (0, _useHoverTriggerInteraction.useHoverTriggerInteraction)(store, {
    enabled: !disabled && openOnHover && !isTouchPressOpen,
    mouseOnly: true,
    move: false,
    handleClose: (0, _safePolygon.safePolygon)(),
    restMs: delay,
    delay: {
      close: closeDelay
    },
    triggerElementRef,
    isActiveTrigger: isTriggerActive
  });
  const getStickIfOpen = (0, _useStableCallback.useStableCallback)(() => store.context.stickIfOpen);
  const click = (0, _useClick.useClick)(store, {
    stickIfOpen: getStickIfOpen
  });
  const interactionTypeProps = (0, _useOpenInteractionType.useOpenMethodTriggerProps)(() => store.select('open'), interactionType => {
    store.set('openMethod', interactionType);
  });
  const rootTriggerProps = store.useState('triggerProps', isMountedByThisTrigger);
  const {
    getButtonProps,
    buttonRef
  } = (0, _useButton.useButton)({
    disabled,
    native: nativeButton
  });
  const {
    handlePreFocusGuardFocus,
    handleFocusTargetFocus
  } = (0, _useTriggerFocusGuards.useTriggerFocusGuards)(store, triggerElementRef);
  const state = {
    disabled,
    open: isOpenedByThisTrigger
  };
  const element = (0, _useRenderElement.useRenderElement)('button', componentProps, {
    state,
    ref: [buttonRef, forwardedRef, registerTrigger, triggerElementRef],
    props: [click.reference, hoverProps, rootTriggerProps, interactionTypeProps, {
      [_constants.CLICK_TRIGGER_IDENTIFIER]: '',
      id: thisTriggerId,
      'aria-haspopup': 'dialog',
      'aria-expanded': isOpenedByThisTrigger,
      'aria-controls': popupId
    }, elementProps, getButtonProps],
    stateAttributesMapping: isPressOpenedByThisTrigger ? _popupStateMapping.pressableTriggerOpenStateMapping : _popupStateMapping.triggerOpenStateMapping
  });

  // `element` keeps its position, so React keeps its DOM node when the focus guards mount.
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(React.Fragment, {
    children: [hasFocusGuards && /*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
      ref: store.context.beforeTriggerFocusGuardRef,
      onFocus: handlePreFocusGuardFocus
    }), element, hasFocusGuards && /*#__PURE__*/(0, _jsxRuntime.jsx)(_FocusGuard.FocusGuard, {
      ref: store.context.triggerFocusTargetRef,
      onFocus: handleFocusTargetFocus
    })]
  });
});
if (process.env.NODE_ENV !== "production") PopoverTrigger.displayName = "PopoverTrigger";