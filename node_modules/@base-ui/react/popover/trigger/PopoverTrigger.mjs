'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { fastComponentRef } from '@base-ui/utils/fastHooks';
import { usePopoverRootContext } from "../root/PopoverRootContext.mjs";
import { useButton } from "../../internals/use-button/useButton.mjs";
import { triggerOpenStateMapping, pressableTriggerOpenStateMapping } from "../../utils/popups/popupStateMapping.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { CLICK_TRIGGER_IDENTIFIER } from "../../internals/constants.mjs";
import { safePolygon } from "../../utils/popups/interactions/safePolygon.mjs";
import { useClick } from "../../utils/popups/interactions/useClick.mjs";
import { useHoverTriggerInteraction } from "../../utils/popups/interactions/useHoverTriggerInteraction.mjs";
import { OPEN_DELAY } from "../utils/constants.mjs";
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { FocusGuard } from "../../utils/popups/focus/FocusGuard.mjs";
import { useTriggerDataForwarding } from "../../utils/popups/popupStoreUtils.mjs";
import { usePopupHandleStore } from "../../utils/popups/usePopupHandleStore.mjs";
import { useTriggerFocusGuards } from "../../utils/popups/useTriggerFocusGuards.mjs";
import { useOpenMethodTriggerProps } from "../../utils/popups/interactions/useOpenInteractionType.mjs";

/**
 * A button that opens the popover.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Popover](https://base-ui.com/react/components/popover)
 */
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const PopoverTrigger = fastComponentRef(function PopoverTrigger(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    disabled = false,
    nativeButton = true,
    handle,
    payload,
    openOnHover = false,
    delay = OPEN_DELAY,
    closeDelay = 0,
    id: idProp,
    ...elementProps
  } = componentProps;
  const rootStore = usePopoverRootContext(true);
  const handleStore = usePopupHandleStore(handle);
  const store = handleStore ?? rootStore;
  if (!store) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(74, "<Popover.Trigger> must be either used within a <Popover.Root> component or provided with a handle.") : _formatErrorMessage(74));
  }
  const thisTriggerId = useBaseUiId(idProp);
  const isTriggerActive = store.useState('isTriggerActive', thisTriggerId);
  const isOpenedByThisTrigger = store.useState('isOpenedByTrigger', thisTriggerId);
  const popupId = store.useState('triggerPopupId', thisTriggerId);
  const triggerElementRef = React.useRef(null);
  const {
    registerTrigger,
    isMountedByThisTrigger
  } = useTriggerDataForwarding(thisTriggerId, triggerElementRef, store, {
    payload,
    disabled,
    openOnHover,
    closeDelay
  });
  const isPressOpenedByThisTrigger = store.useState('isPressOpenedByTrigger', thisTriggerId);
  const isTouchPressOpen = store.useState('isTouchPressOpen', openOnHover);
  const hasFocusGuards = store.useState('hasTriggerFocusGuards', thisTriggerId);
  const hoverProps = useHoverTriggerInteraction(store, {
    enabled: !disabled && openOnHover && !isTouchPressOpen,
    mouseOnly: true,
    move: false,
    handleClose: safePolygon(),
    restMs: delay,
    delay: {
      close: closeDelay
    },
    triggerElementRef,
    isActiveTrigger: isTriggerActive
  });
  const getStickIfOpen = useStableCallback(() => store.context.stickIfOpen);
  const click = useClick(store, {
    stickIfOpen: getStickIfOpen
  });
  const interactionTypeProps = useOpenMethodTriggerProps(() => store.select('open'), interactionType => {
    store.set('openMethod', interactionType);
  });
  const rootTriggerProps = store.useState('triggerProps', isMountedByThisTrigger);
  const {
    getButtonProps,
    buttonRef
  } = useButton({
    disabled,
    native: nativeButton
  });
  const {
    handlePreFocusGuardFocus,
    handleFocusTargetFocus
  } = useTriggerFocusGuards(store, triggerElementRef);
  const state = {
    disabled,
    open: isOpenedByThisTrigger
  };
  const element = useRenderElement('button', componentProps, {
    state,
    ref: [buttonRef, forwardedRef, registerTrigger, triggerElementRef],
    props: [click.reference, hoverProps, rootTriggerProps, interactionTypeProps, {
      [CLICK_TRIGGER_IDENTIFIER]: '',
      id: thisTriggerId,
      'aria-haspopup': 'dialog',
      'aria-expanded': isOpenedByThisTrigger,
      'aria-controls': popupId
    }, elementProps, getButtonProps],
    stateAttributesMapping: isPressOpenedByThisTrigger ? pressableTriggerOpenStateMapping : triggerOpenStateMapping
  });

  // `element` keeps its position, so React keeps its DOM node when the focus guards mount.
  return /*#__PURE__*/_jsxs(React.Fragment, {
    children: [hasFocusGuards && /*#__PURE__*/_jsx(FocusGuard, {
      ref: store.context.beforeTriggerFocusGuardRef,
      onFocus: handlePreFocusGuardFocus
    }), element, hasFocusGuards && /*#__PURE__*/_jsx(FocusGuard, {
      ref: store.context.triggerFocusTargetRef,
      onFocus: handleFocusTargetFocus
    })]
  });
});
if (process.env.NODE_ENV !== "production") PopoverTrigger.displayName = "PopoverTrigger";