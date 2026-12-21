'use client';

import * as React from 'react';
import { fastComponent } from '@base-ui/utils/fastHooks';
import { EMPTY_OBJECT } from '@base-ui/utils/empty';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { TooltipRootContext } from "./TooltipRootContext.mjs";
import { useClientPoint } from "../../utils/popups/interactions/useClientPoint.mjs";
import { useDismiss } from "../../utils/popups/interactions/useDismiss.mjs";
import { createChangeEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import { renderPopupRootChildren, usePopupRoot } from "../../utils/popups/popupRoot.mjs";
import { usePopupInteractionProps } from "../../utils/popups/popupStoreUtils.mjs";
import { mergeProps } from "../../merge-props/index.mjs";
import { TooltipStore } from "../store/TooltipStore.mjs";
import { REASONS } from "../../internals/reasons.mjs";

/**
 * Groups all parts of the tooltip.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Tooltip](https://base-ui.com/react/components/tooltip)
 */
import { jsx as _jsx } from "react/jsx-runtime";
export const TooltipRoot = fastComponent(function TooltipRoot(props) {
  const {
    disabled = false,
    disableHoverablePopup = false,
    trackCursorAxis = 'none',
    handle,
    children
  } = props;
  const {
    store,
    open,
    mounted,
    payload,
    transitionStatus
  } = usePopupRoot(props, (initialState, defaultPopupId) => new TooltipStore(initialState, defaultPopupId), {
    closeOnActiveTriggerUnmount: true,
    disabled
  });
  const openState = store.useState('open');
  const activeTriggerId = store.useState('activeTriggerId');
  store.useSyncedValues({
    trackCursorAxis,
    disableHoverablePopup,
    disabled
  });
  const isInstantPhase = store.useState('isInstantPhase');
  const instantType = store.useState('instantType');
  const lastOpenChangeReason = store.useState('lastOpenChangeReason');

  // Animations should be instant in two cases:
  // 1) Opening during the provider's instant phase (adjacent tooltip opens instantly)
  // 2) Closing because another tooltip opened (reason === 'none')
  // Otherwise, allow the animation to play. In particular, do not disable animations
  // during the 'ending' phase unless it's due to a sibling opening.
  const previousInstantTypeRef = React.useRef(null);
  useIsoLayoutEffect(() => {
    if (openState && disabled) {
      store.setOpen(false, createChangeEventDetails(REASONS.disabled));
    }
  }, [openState, disabled, store]);
  useIsoLayoutEffect(() => {
    if (transitionStatus === 'ending' && lastOpenChangeReason === REASONS.none || transitionStatus !== 'ending' && isInstantPhase) {
      // Capture the current instant type so we can restore it later
      // and set to 'delay' to disable animations while moving from one trigger to another
      // within a delay group.
      if (instantType !== 'delay') {
        previousInstantTypeRef.current = instantType;
      }
      store.set('instantType', 'delay');
    } else if (previousInstantTypeRef.current !== null) {
      store.set('instantType', previousInstantTypeRef.current);
      previousInstantTypeRef.current = null;
    }
  }, [transitionStatus, isInstantPhase, lastOpenChangeReason, instantType, store]);
  useIsoLayoutEffect(() => {
    if (open) {
      if (activeTriggerId == null) {
        store.set('payload', undefined);
      }
    }
  }, [store, activeTriggerId, open]);
  const shouldRenderInteractions = open || mounted || !disabled && trackCursorAxis !== 'none';
  return /*#__PURE__*/_jsx(TooltipRootContext.Provider, {
    value: store,
    children: renderPopupRootChildren({
      store,
      handle,
      interactions: shouldRenderInteractions && /*#__PURE__*/_jsx(TooltipInteractions, {
        store: store,
        disabled: disabled,
        trackCursorAxis: trackCursorAxis
      }),
      children,
      payload
    })
  });
});
if (process.env.NODE_ENV !== "production") TooltipRoot.displayName = "TooltipRoot";
function TooltipInteractions({
  store,
  disabled,
  trackCursorAxis
}) {
  const dismiss = useDismiss(store, {
    enabled: !disabled,
    referencePress: () => store.select('closeOnClick')
  });
  const clientPoint = useClientPoint(store, {
    enabled: !disabled && trackCursorAxis !== 'none',
    axis: trackCursorAxis === 'none' ? undefined : trackCursorAxis
  });

  // Active and inactive triggers share the same cursor-tracking and dismiss handlers.
  const triggerProps = React.useMemo(() => mergeProps(clientPoint.reference, dismiss.reference), [clientPoint.reference, dismiss.reference]);
  usePopupInteractionProps(store, {
    activeTriggerProps: triggerProps,
    inactiveTriggerProps: triggerProps,
    popupProps: dismiss.floating ?? EMPTY_OBJECT
  });
  return null;
}