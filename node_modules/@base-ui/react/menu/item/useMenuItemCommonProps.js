"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useMenuItemCommonProps = useMenuItemCommonProps;
var _platform = require("@base-ui/utils/platform");
var _reasons = require("../../internals/reasons");
var _ContextMenuRootContext = require("../../context-menu/root/ContextMenuRootContext");
var _MenuRootContext = require("../root/MenuRootContext");
var _dispatchClickWithModifiers = require("../../utils/dispatchClickWithModifiers");
var _menuTreeEvents = require("../utils/menuTreeEvents");
function preventMouseDownDefault(event) {
  event.preventDefault();
}
/**
 * Returns common props shared by all menu item types.
 * This hook extracts the shared logic for id, role, tabIndex, and interaction handlers.
 */
function useMenuItemCommonProps(params) {
  const {
    closeOnClick,
    highlighted,
    id,
    itemRef,
    isSubmenuTrigger
  } = params;
  const rootContext = (0, _MenuRootContext.useMenuRootContext)();
  const contextMenuContext = (0, _ContextMenuRootContext.useContextMenuRootContext)(true);
  const {
    store
  } = rootContext;

  // A submenu trigger is an item of the parent menu's list, so it follows that list's focus model.
  const virtualFocus = isSubmenuTrigger ? rootContext.parentVirtualFocus : rootContext.virtualFocus;
  const listStore = isSubmenuTrigger && rootContext.parent.type === 'menu' ? rootContext.parent.store : store;
  const ariaSelected = listStore.useState('webkitAriaSelected', highlighted);
  const nodeId = listStore.useState('popupNodeId');
  const typingRef = listStore.context.typingRef;
  const menuEvents = (0, _menuTreeEvents.getMenuTreeEvents)(store.useState('popupTree'));
  const highlightedWhileOpen = store.useState('highlightedWhileOpen', highlighted);

  // `-1` rather than omitting it, which leaves links and buttons in the tab order.
  const tabIndex = !virtualFocus && highlightedWhileOpen ? 0 : -1;
  return {
    id,
    role: 'menuitem',
    tabIndex,
    'aria-selected': ariaSelected,
    // Real focus stays on the input or list that owns virtual navigation.
    onMouseDown: virtualFocus ? preventMouseDownDefault : undefined,
    onKeyDown(event) {
      if (event.key === ' ' && typingRef.current) {
        event.preventDefault();
      }
    },
    onMouseMove(event) {
      if (!nodeId) {
        return;
      }

      // Inform the floating tree that a menu item within this menu was hovered/moved over
      // so unrelated descendant submenus can be closed.
      menuEvents.emit('nodeItemHover', {
        nodeId,
        target: event.currentTarget
      });
    },
    onClick(event) {
      if (closeOnClick) {
        menuEvents.emit('treeClose', {
          domEvent: event.nativeEvent,
          reason: _reasons.REASONS.itemPress
        });
      }
    },
    onMouseUp(event) {
      if (contextMenuContext) {
        const initialCursorPoint = contextMenuContext.initialCursorPointRef.current;
        contextMenuContext.initialCursorPointRef.current = null;
        if (initialCursorPoint && Math.abs(event.clientX - initialCursorPoint.x) <= 1 && Math.abs(event.clientY - initialCursorPoint.y) <= 1) {
          return;
        }

        // On non-macOS platforms, this mouseup belongs to the right-click gesture
        // that opened the context menu, so it must not activate an item.
        if (!_platform.platform.os.mac && event.button === 2) {
          return;
        }
      }
      if (itemRef.current && !isSubmenuTrigger && store.context.allowMouseUpTriggerRef.current && (!contextMenuContext || event.button === 2)) {
        // Drag release has no mousedown on this item. Focus it before activation so
        // arrow navigation continues from it when the menu stays open.
        if (!virtualFocus) {
          itemRef.current.focus({
            preventScroll: true
          });
        }
        // The press started on the trigger and was released over the item, so the item
        // needs a synthetic click. Its `closeOnClick` preference still applies.
        // `detail: 1` and `pointerType: 'mouse'` mark this as a mouse-gesture click so
        // MenuRoot and FloatingFocusManager don't treat it as a keyboard activation.
        (0, _dispatchClickWithModifiers.dispatchClickWithModifiers)(itemRef.current, event, {
          detail: 1,
          pointerType: 'mouse'
        });
      }
    }
  };
}