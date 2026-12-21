'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
import { useTimeout } from '@base-ui/utils/useTimeout';
import { ownerDocument } from '@base-ui/utils/owner';
import { fastComponentRef } from '@base-ui/utils/fastHooks';
import { useStableCallback } from '@base-ui/utils/useStableCallback';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { EMPTY_OBJECT } from '@base-ui/utils/empty';
import { contains, getTarget } from '@base-ui/utils/shadowDom';
import { safePolygon } from "../../utils/popups/interactions/safePolygon.mjs";
import { useClick } from "../../utils/popups/interactions/useClick.mjs";
import { usePopupTree, usePopupParentNodeId } from "../../utils/popups/tree/PopupTree.mjs";
import { useHoverTriggerInteraction } from "../../utils/popups/interactions/useHoverTriggerInteraction.mjs";
import { MenuDisabledContext, useMenuRootContext } from "../root/MenuRootContext.mjs";
import { pressableTriggerOpenStateMapping } from "../../utils/popups/popupStateMapping.mjs";
import { useRenderElement } from "../../internals/useRenderElement.mjs";
import { useButton } from "../../internals/use-button/useButton.mjs";
import { isMouseWithinBounds } from "../../utils/getPseudoElementBounds.mjs";
import { useCompositeRootContext } from "../../internals/composite/root/CompositeRootContext.mjs";
import { findRootOwnerId } from "../utils/findRootOwnerId.mjs";
import { usePopupHandleStore } from "../../utils/popups/usePopupHandleStore.mjs";
import { useTriggerDataForwarding } from "../../utils/popups/popupStoreUtils.mjs";
import { useTriggerFocusGuards } from "../../utils/popups/useTriggerFocusGuards.mjs";
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { REASONS } from "../../internals/reasons.mjs";
import { MenubarContext } from "../../menubar/MenubarContext.mjs";
import { PATIENT_CLICK_THRESHOLD } from "../../internals/constants.mjs";
import { FocusGuard } from "../../utils/popups/focus/FocusGuard.mjs";
import { getMenuTreeEvents } from "../utils/menuTreeEvents.mjs";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const NO_PARENT = {
  type: undefined
};

/**
 * A button that opens the menu.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Menu](https://base-ui.com/react/components/menu)
 */
export const MenuTrigger = fastComponentRef(function MenuTrigger(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    disabled: disabledProp = false,
    nativeButton = true,
    id: idProp,
    openOnHover: openOnHoverProp,
    delay = 100,
    closeDelay = 0,
    handle,
    payload,
    ...elementProps
  } = componentProps;
  const rootContext = useMenuRootContext(true);
  const handleStore = usePopupHandleStore(handle);
  const store = handleStore ?? rootContext?.store;
  if (!store) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(85, "<Menu.Trigger> must be either used within a <Menu.Root> component or provided with a handle.") : _formatErrorMessage(85));
  }
  const thisTriggerId = useBaseUiId(idProp);
  const isTriggerActive = store.useState('isTriggerActive', thisTriggerId);
  const isOpenedByThisTrigger = store.useState('isOpenedByTrigger', thisTriggerId);
  const controlsId = store.useState('triggerControlsId', thisTriggerId);
  const triggerElementRef = React.useRef(null);
  const menubar = React.useContext(MenubarContext);
  const parent = menubar?.parent ?? NO_PARENT;
  const isInMenubar = parent.type === 'menubar';
  const compositeRootContext = useCompositeRootContext(true);
  const tree = usePopupTree();
  const parentNodeId = usePopupParentNodeId();
  const {
    registerTrigger,
    isMountedByThisTrigger
  } = useTriggerDataForwarding(thisTriggerId, triggerElementRef, store, {
    payload,
    closeDelay,
    parent,
    triggerTree: tree,
    triggerParentNodeId: parentNodeId,
    // Only a Menubar navigates between menus with keys pressed inside them.
    keyboardEventRelay: isInMenubar ? compositeRootContext?.relayKeyboardEvent : undefined
  });
  const storeDisabled = store.useState('disabled');
  const contextDisabled = React.useContext(MenuDisabledContext);
  // A detached trigger outside its own root can only read the store.
  const rootDisabled = rootContext?.store === store ? contextDisabled : storeDisabled;
  const disabled = disabledProp || rootDisabled || isInMenubar && parent.context.disabled;
  const {
    getButtonProps,
    buttonRef
  } = useButton({
    disabled,
    native: nativeButton
  });
  React.useEffect(() => {
    if (!isOpenedByThisTrigger && parent.type === undefined) {
      store.context.allowMouseUpTriggerRef.current = false;
    }
  }, [store, isOpenedByThisTrigger, parent.type]);
  const allowMouseUpTriggerTimeout = useTimeout();
  const handleDocumentMouseUp = useStableCallback(mouseEvent => {
    if (!triggerElementRef.current) {
      return;
    }
    allowMouseUpTriggerTimeout.clear();
    store.context.allowMouseUpTriggerRef.current = false;
    const mouseUpTarget = getTarget(mouseEvent);
    if (contains(triggerElementRef.current, mouseUpTarget) || contains(store.select('positionerElement'), mouseUpTarget) || mouseUpTarget === triggerElementRef.current) {
      return;
    }
    if (mouseUpTarget != null && findRootOwnerId(mouseUpTarget) === store.select('rootId')) {
      return;
    }
    if (isMouseWithinBounds(mouseEvent, triggerElementRef.current)) {
      return;
    }
    getMenuTreeEvents(store.select('popupTree')).emit('treeClose', {
      domEvent: mouseEvent,
      reason: REASONS.cancelOpen
    });
  });
  React.useEffect(() => {
    const doc = ownerDocument(triggerElementRef.current);
    if (isOpenedByThisTrigger && store.select('lastOpenChangeReason') === REASONS.triggerHover) {
      doc.addEventListener('mouseup', handleDocumentMouseUp, {
        once: true
      });
      return () => {
        doc.removeEventListener('mouseup', handleDocumentMouseUp);
      };
    }
    return undefined;
  }, [isOpenedByThisTrigger, handleDocumentMouseUp, store]);
  const parentMenubarHasSubmenuOpen = isInMenubar && parent.context.hasSubmenuOpen;
  const openOnHover = openOnHoverProp ?? parentMenubarHasSubmenuOpen;
  const hoverProps = useHoverTriggerInteraction(store, {
    enabled: openOnHover && !disabled && (!isInMenubar || parentMenubarHasSubmenuOpen && !isMountedByThisTrigger),
    handleClose: safePolygon({
      blockPointerEvents: !isInMenubar
    }),
    mouseOnly: true,
    move: false,
    restMs: parent.type === undefined ? delay : undefined,
    delay: {
      close: closeDelay
    },
    triggerElementRef,
    isActiveTrigger: isTriggerActive
  });

  // Whether to ignore clicks to open the menu.
  // `lastOpenChangeReason` doesn't need to be reactive here, as we need to run this
  // only when `isOpenedByThisTrigger` changes.
  const stickIfOpen = useStickIfOpen(isOpenedByThisTrigger, store.select('lastOpenChangeReason'));
  const click = useClick(store, {
    enabled: !disabled,
    event: isOpenedByThisTrigger && isInMenubar ? 'click' : 'mousedown',
    toggle: true,
    ignoreMouse: false,
    stickIfOpen: parent.type === undefined ? stickIfOpen : false
  });
  const rootTriggerProps = store.useState('triggerProps', isMountedByThisTrigger);
  // A filterable menu keeps real focus inside its popup and publishes what its trigger needs.
  const filterTriggerProps = store.useState('filterTriggerProps');
  const {
    handlePreFocusGuardFocus,
    handleFocusTargetFocus
  } = useTriggerFocusGuards(store, triggerElementRef);
  const state = {
    disabled,
    open: isOpenedByThisTrigger
  };
  const ref = [forwardedRef, buttonRef, registerTrigger, triggerElementRef];
  const getProps = menubarProps => [click.reference, hoverProps ?? EMPTY_OBJECT, rootTriggerProps, {
    'aria-haspopup': 'menu',
    'aria-controls': controlsId,
    id: thisTriggerId,
    onMouseDown: event => {
      if (store.select('open')) {
        return;
      }

      // mousedown -> mouseup on menu item should not trigger it within 200ms.
      allowMouseUpTriggerTimeout.start(200, () => {
        store.context.allowMouseUpTriggerRef.current = true;
      });
      const doc = ownerDocument(event.currentTarget);
      doc.addEventListener('mouseup', handleDocumentMouseUp, {
        once: true
      });
    }
  }, filterTriggerProps, menubarProps, elementProps, getButtonProps];
  const element = useRenderElement('button', componentProps, {
    enabled: !isInMenubar,
    stateAttributesMapping: pressableTriggerOpenStateMapping,
    state,
    ref,
    props: isInMenubar ? undefined : getProps()
  });
  if (menubar) {
    return /*#__PURE__*/_jsx(menubar.Trigger, {
      store: store,
      focusEnabled: !disabled && parentMenubarHasSubmenuOpen,
      render: render,
      className: className,
      style: style,
      state: state,
      refs: ref,
      getProps: getProps
    });
  }

  // `element` keeps its position, so React keeps its DOM node when the focus guards mount.
  return /*#__PURE__*/_jsxs(React.Fragment, {
    children: [isOpenedByThisTrigger && /*#__PURE__*/_jsx(FocusGuard, {
      ref: store.context.beforeTriggerFocusGuardRef,
      onFocus: handlePreFocusGuardFocus
    }), element, isOpenedByThisTrigger && /*#__PURE__*/_jsx(FocusGuard, {
      ref: store.context.triggerFocusTargetRef,
      onFocus: handleFocusTargetFocus
    })]
  });
});
if (process.env.NODE_ENV !== "production") MenuTrigger.displayName = "MenuTrigger";
/**
 * Determines whether to ignore clicks after a hover-open.
 */
function useStickIfOpen(open, openReason) {
  const stickIfOpenTimeout = useTimeout();
  const [stickIfOpen, setStickIfOpen] = React.useState(false);
  useIsoLayoutEffect(() => {
    if (open && openReason === REASONS.triggerHover) {
      // Only allow "patient" clicks to close the menu if it's open.
      // If they clicked within 500ms of the menu opening, keep it open.
      setStickIfOpen(true);
      stickIfOpenTimeout.start(PATIENT_CLICK_THRESHOLD, () => {
        setStickIfOpen(false);
      });
    } else if (!open) {
      stickIfOpenTimeout.clear();
      setStickIfOpen(false);
    }
  }, [open, openReason, stickIfOpenTimeout]);
  return stickIfOpen;
}