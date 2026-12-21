'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
import { isElement } from '@floating-ui/utils/dom';
import { fastComponentRef } from '@base-ui/utils/fastHooks';
import { useTimeout } from '@base-ui/utils/useTimeout';
import { useValueAsRef } from '@base-ui/utils/useValueAsRef';
import { closest, contains, getTarget } from '@base-ui/utils/shadowDom';
import { useTooltipRootContext } from "../root/TooltipRootContext.mjs";
import { triggerOpenStateMapping } from "../../utils/popups/popupStateMapping.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { usePopupHandleStore } from "../../utils/popups/usePopupHandleStore.mjs";
import { useTriggerDataForwarding } from "../../utils/popups/popupStoreUtils.mjs";
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { DEFAULT_DELAY_GROUP, useTooltipDelayGroup } from "../provider/TooltipProviderContext.mjs";
import { safePolygon } from "../../utils/popups/interactions/safePolygon.mjs";
import { useFocus } from "../../utils/popups/interactions/useFocus.mjs";
import { useHoverTriggerInteraction } from "../../utils/popups/interactions/useHoverTriggerInteraction.mjs";
import { isMouseLikePointerType } from "../../utils/popups/event.mjs";
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { getHoverIntent } from "../../utils/popups/interactions/hoverIntent.mjs";
import * as TooltipTriggerDataAttributes from "./TooltipTriggerDataAttributes.mjs";
import { OPEN_DELAY } from "../utils/constants.mjs";
const TOOLTIP_TRIGGER_IDENTIFIER = 'data-base-ui-tooltip-trigger';
function getTargetElement(event) {
  const target = getTarget(event);
  return isElement(target) ? target : null;
}

/**
 * An element to attach the tooltip to.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Tooltip](https://base-ui.com/react/components/tooltip)
 */
export const TooltipTrigger = fastComponentRef(function TooltipTrigger(componentProps, forwardedRef) {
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
  const rootStore = useTooltipRootContext(true);
  const handleStore = usePopupHandleStore(handle);
  const store = handleStore ?? rootStore;
  if (!store) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(82, "<Tooltip.Trigger> must be either used within a <Tooltip.Root> component or provided with a handle.") : _formatErrorMessage(82));
  }
  const thisTriggerId = useBaseUiId(idProp);
  const isTriggerActive = store.useState('isTriggerActive', thisTriggerId);
  const isOpenedByThisTrigger = store.useState('isOpenedByTrigger', thisTriggerId);
  const triggerElementRef = React.useRef(null);
  const {
    registerTrigger,
    isMountedByThisTrigger
  } = useTriggerDataForwarding(thisTriggerId, triggerElementRef, store, {
    payload,
    closeOnClick,
    closeDelay: closeDelay ?? 0
  });
  const group = useTooltipDelayGroup(store, isOpenedByThisTrigger);
  const hoverIntent = getHoverIntent(store);
  const rootDisabled = store.useState('disabled');
  const disabled = disabledProp || rootDisabled;
  const disabledRef = useValueAsRef(disabled);
  const trackCursorAxis = store.useState('trackCursorAxis');
  const disableHoverablePopup = store.useState('disableHoverablePopup');
  const isNestedTriggerHoveredRef = React.useRef(false);
  const nestedTriggerOpenTimeout = useTimeout();
  // Local copy so it can be cleared on mouseLeave without resetting the hover hook's own pointerType.
  const pointerTypeRef = React.useRef(undefined);
  function getOpenDelay() {
    // Adjacent tooltips open instantly while the group is active.
    if (group !== DEFAULT_DELAY_GROUP && group.current) {
      return 0;
    }
    return delay ?? group.delay ?? OPEN_DELAY;
  }
  function isEnabledNestedTriggerTarget(target) {
    const triggerEl = triggerElementRef.current;
    const nearestTrigger = closest(target, `[${TOOLTIP_TRIGGER_IDENTIFIER}]`);
    // `contains` is false when either element is missing.
    return nearestTrigger !== triggerEl && contains(triggerEl, nearestTrigger);
  }
  const hoverProps = useHoverTriggerInteraction(store, {
    enabled: !disabled,
    mouseOnly: true,
    move: false,
    handleClose: !disableHoverablePopup && trackCursorAxis !== 'both' ? safePolygon() : null,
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
  const focusProps = useFocus(store, {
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
      if (store.select('open') && store.select('lastOpenChangeReason') === REASONS.triggerHover) {
        store.setOpen(false, createChangeEventDetails(REASONS.triggerHover, event));
      }
      return;
    }
    if (wasNestedTriggerHovered && triggerEl && contains(triggerEl, target) && !disabledRef.current && !store.select('open') &&
    // Match the hover hook's non-strict mouse fallback for mouse-only event sequences.
    isMouseLikePointerType(pointerTypeRef.current)) {
      const open = () => {
        if (!isNestedTriggerHoveredRef.current && !disabledRef.current && !store.select('open')) {
          store.setOpen(true, createChangeEventDetails(REASONS.triggerHover, event, triggerEl));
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
  const element = useRenderElement('button', componentProps, {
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
    stateAttributesMapping: triggerOpenStateMapping
  });
  return element;
});
if (process.env.NODE_ENV !== "production") TooltipTrigger.displayName = "TooltipTrigger";