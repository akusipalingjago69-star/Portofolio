'use client';

import * as React from 'react';
import { PopupTreeNode, PopupTree, usePopupNodeId, usePopupTree } from "../utils/popups/tree/PopupTree.mjs";
import { MenubarContext } from "./MenubarContext.mjs";
import { MenubarTrigger } from "./MenubarTrigger.mjs";
import { CompositeRoot } from "../internals/composite/root/CompositeRoot.mjs";
import { useBaseUiId } from "../internals/useBaseUiId.mjs";
import { getMenuTreeEvents } from "../menu/utils/menuTreeEvents.mjs";
import * as MenubarDataAttributes from "./MenubarDataAttributes.mjs";
import { REASONS } from "../internals/reasons.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
const menubarStateAttributesMapping = {
  hasSubmenuOpen(value) {
    return value ? {
      [MenubarDataAttributes.hasSubmenuOpen]: ''
    } : null;
  }
};

/**
 * The container for menus.
 *
 * Documentation: [Base UI Menubar](https://base-ui.com/react/components/menubar)
 */
export const Menubar = /*#__PURE__*/React.forwardRef(function Menubar(props, forwardedRef) {
  const {
    orientation = 'horizontal',
    loopFocus = true,
    render,
    className,
    modal = true,
    disabled = false,
    id: idProp,
    style,
    ...elementProps
  } = props;
  const [contentElement, setContentElement] = React.useState(null);
  const [hasSubmenuOpen, setHasSubmenuOpen] = React.useState(false);
  const id = useBaseUiId(idProp);
  const state = {
    orientation,
    modal,
    hasSubmenuOpen
  };
  const allowMouseUpTriggerRef = React.useRef(false);
  const context = React.useMemo(() => ({
    Trigger: MenubarTrigger,
    parent: {
      type: 'menubar',
      context: {
        contentElement,
        setContentElement,
        setHasSubmenuOpen,
        hasSubmenuOpen,
        modal,
        disabled,
        orientation,
        allowMouseUpTriggerRef,
        rootId: id
      }
    }
  }), [contentElement, hasSubmenuOpen, modal, disabled, orientation, id]);
  return /*#__PURE__*/_jsx(MenubarContext.Provider, {
    value: context,
    children: /*#__PURE__*/_jsx(PopupTree, {
      children: /*#__PURE__*/_jsx(MenubarContent, {
        setHasSubmenuOpen: setHasSubmenuOpen,
        children: /*#__PURE__*/_jsx(CompositeRoot, {
          render: render,
          className: className,
          style: style,
          state: state,
          stateAttributesMapping: menubarStateAttributesMapping,
          refs: [forwardedRef, setContentElement],
          props: [{
            role: 'menubar',
            id,
            'aria-orientation': orientation
          }, elementProps],
          orientation: orientation,
          loopFocus: loopFocus,
          enableHomeAndEndKeys: true,
          highlightItemOnHover: hasSubmenuOpen
        })
      })
    })
  });
});
if (process.env.NODE_ENV !== "production") Menubar.displayName = "Menubar";
function MenubarContent(props) {
  const {
    setHasSubmenuOpen
  } = props;
  const nodeId = usePopupNodeId();
  const menuEvents = getMenuTreeEvents(usePopupTree());
  React.useEffect(() => {
    function onSubmenuOpenChange(details) {
      if (!details.nodeId || details.parentNodeId !== nodeId) {
        return;
      }
      if (details.open) {
        setHasSubmenuOpen(true);
      } else if (details.reason !== REASONS.siblingOpen && details.reason !== REASONS.listNavigation) {
        setHasSubmenuOpen(false);
      }
    }
    menuEvents.on('nodeOpenChange', onSubmenuOpenChange);
    return () => {
      menuEvents.off('nodeOpenChange', onSubmenuOpenChange);
    };
  }, [menuEvents, nodeId, setHasSubmenuOpen]);
  return /*#__PURE__*/_jsx(PopupTreeNode, {
    id: nodeId,
    children: props.children
  });
}