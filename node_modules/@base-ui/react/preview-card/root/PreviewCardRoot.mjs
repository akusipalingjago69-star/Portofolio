'use client';

import { fastComponent } from '@base-ui/utils/fastHooks';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useDismiss } from "../../utils/popups/interactions/useDismiss.mjs";
import { PopupTree } from "../../utils/popups/tree/PopupTree.mjs";
import { PreviewCardRootContext, usePreviewCardRootContext } from "./PreviewCardContext.mjs";
import { PreviewCardStore } from "../store/PreviewCardStore.mjs";
import { renderPopupRootChildren, usePopupRoot } from "../../utils/popups/popupRoot.mjs";
import { usePopupInteractionProps } from "../../utils/popups/popupStoreUtils.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
function PreviewCardRootComponent(props) {
  const {
    handle,
    children
  } = props;
  const {
    store,
    open,
    mounted,
    payload
  } = usePopupRoot(props, (initialState, defaultPopupId) => new PreviewCardStore(initialState, defaultPopupId), {
    closeOnActiveTriggerUnmount: true,
    ownsTreeNode: true
  });
  const activeTriggerId = store.useState('activeTriggerId');
  useIsoLayoutEffect(() => {
    if (open && activeTriggerId == null) {
      store.set('payload', undefined);
    }
  }, [store, activeTriggerId, open]);

  // Detached triggers share this one Root, so mounting its interactions eagerly is cheap. The
  // trigger props they publish then stay stable, so opening and closing doesn't re-render inactive
  // triggers.
  const shouldRenderInteractions = open || mounted || handle != null;
  return /*#__PURE__*/_jsx(PreviewCardRootContext.Provider, {
    value: store,
    children: renderPopupRootChildren({
      store,
      handle,
      interactions: shouldRenderInteractions && /*#__PURE__*/_jsx(PreviewCardInteractions, {
        store: store
      }),
      children,
      payload
    })
  });
}
function PreviewCardInteractions({
  store
}) {
  const dismiss = useDismiss(store);

  // `useDismiss` is not given an `enabled` option, so all three prop bags are always defined.
  // `dismiss.trigger` is the same object as `dismiss.reference`.
  usePopupInteractionProps(store, {
    activeTriggerProps: dismiss.reference,
    inactiveTriggerProps: dismiss.trigger,
    popupProps: dismiss.floating
  });
  return null;
}

/**
 * Groups all parts of the preview card.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Preview Card](https://base-ui.com/react/components/preview-card)
 */
export const PreviewCardRoot = fastComponent(function PreviewCardRoot(props) {
  if (usePreviewCardRootContext(true)) {
    return /*#__PURE__*/_jsx(PreviewCardRootComponent, {
      ...props
    });
  }
  return /*#__PURE__*/_jsx(PopupTree, {
    children: /*#__PURE__*/_jsx(PreviewCardRootComponent, {
      ...props
    })
  });
});
if (process.env.NODE_ENV !== "production") PreviewCardRoot.displayName = "PreviewCardRoot";