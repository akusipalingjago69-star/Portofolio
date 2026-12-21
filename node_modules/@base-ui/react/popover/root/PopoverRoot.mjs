'use client';

import * as React from 'react';
import { fastComponent } from '@base-ui/utils/fastHooks';
import { useDismiss } from "../../utils/popups/interactions/useDismiss.mjs";
import { PopupTree } from "../../utils/popups/tree/PopupTree.mjs";
import { PopoverRootContext, usePopoverRootContext } from "./PopoverRootContext.mjs";
import { PopoverStore } from "../store/PopoverStore.mjs";
import { renderPopupRootChildren, usePopupRoot, usePopupRootSync } from "../../utils/popups/popupRoot.mjs";
import { usePopupInteractionProps } from "../../utils/popups/popupStoreUtils.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
const PopoverRootComponent = fastComponent(function PopoverRootComponent({
  props
}) {
  const {
    children,
    modal = false,
    handle
  } = props;
  const {
    store,
    open,
    mounted,
    payload
  } = usePopupRoot(props, (initialState, defaultPopupId) => new PopoverStore({
    ...initialState,
    modal
  }, defaultPopupId), {
    ownsTreeNode: true
  });

  // Dispose the patient-click timeout held in the store's context on unmount.
  React.useEffect(() => store.context.stickIfOpenTimeout.disposeEffect(), [store]);
  usePopupRootSync(store, open);
  store.useSyncedValues({
    modal
  });
  React.useEffect(() => {
    if (!open) {
      store.context.stickIfOpenTimeout.clear();
    }
  }, [store, open]);

  // Detached triggers share this one Root, so mounting its interactions eagerly is cheap. The
  // trigger props they publish then stay stable, so opening and closing doesn't re-render inactive
  // triggers.
  const shouldRenderInteractions = open || mounted || handle != null;
  return /*#__PURE__*/_jsx(PopoverRootContext.Provider, {
    value: store,
    children: renderPopupRootChildren({
      store,
      handle,
      interactions: shouldRenderInteractions && /*#__PURE__*/_jsx(PopoverInteractions, {
        store: store,
        modal: modal
      }),
      children,
      payload
    })
  });
});

/**
 * Groups all parts of the popover.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Popover](https://base-ui.com/react/components/popover)
 */
if (process.env.NODE_ENV !== "production") PopoverRootComponent.displayName = "PopoverRootComponent";
export function PopoverRoot(props) {
  if (usePopoverRootContext(true)) {
    return /*#__PURE__*/_jsx(PopoverRootComponent, {
      props: props
    });
  }
  return /*#__PURE__*/_jsx(PopupTree, {
    children: /*#__PURE__*/_jsx(PopoverRootComponent, {
      props: props
    })
  });
}
function PopoverInteractions({
  store,
  modal
}) {
  const dismiss = useDismiss(store, {
    outsidePressEvent: {
      // Ensure `aria-hidden` on outside elements is removed immediately
      // on outside press when trapping focus.
      mouse: modal === 'trap-focus' ? 'sloppy' : 'intentional',
      touch: 'sloppy'
    }
  });

  // `useDismiss` is not given an `enabled` option, so it always returns both prop bags. Restore
  // the `EMPTY_OBJECT` fallbacks if that ever changes: the store fields are non-optional.
  // `dismiss.trigger` is always the same object as `dismiss.reference`.
  const triggerProps = dismiss.reference;
  // PopoverPopup already spreads `FOCUSABLE_POPUP_PROPS` directly, so the popup
  // props only need to carry the dismiss handlers.
  const popupProps = dismiss.floating;
  usePopupInteractionProps(store, {
    activeTriggerProps: triggerProps,
    inactiveTriggerProps: triggerProps,
    popupProps
  });
  return null;
}