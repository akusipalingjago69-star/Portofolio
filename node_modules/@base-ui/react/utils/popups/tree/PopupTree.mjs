'use client';

import * as React from 'react';
import { useId } from '@base-ui/utils/useId';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useRefWithInit } from '@base-ui/utils/useRefWithInit';
import { PopupTreeRegistry } from "./PopupTreeRegistry.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
const PopupTreeNodeContext = /*#__PURE__*/React.createContext(undefined);
/**
 * Provides a popup tree the caller owns, such as a menu that moves between trees.
 */
if (process.env.NODE_ENV !== "production") PopupTreeNodeContext.displayName = "PopupTreeNodeContext";
export const PopupTreeContext = /*#__PURE__*/React.createContext(null);

/**
 * Returns the parent node id for nested floating elements, if available.
 * Returns `null` for top-level floating elements.
 */
if (process.env.NODE_ENV !== "production") PopupTreeContext.displayName = "PopupTreeContext";
export const usePopupParentNodeId = () => React.useContext(PopupTreeNodeContext) || null;

/**
 * Returns the nearest popup tree, if available.
 */
export const usePopupTree = () => React.useContext(PopupTreeContext);

/**
 * Registers a node into the `PopupTree`, returning its id.
 * @see https://floating-ui.com/docs/FloatingTree
 */
export function usePopupNodeId() {
  const id = useId();
  useRegisterPopupNode(id);
  return id;
}

/**
 * Registers a node with the given id into the `PopupTree`, under the node this hook renders in.
 */
export function useRegisterPopupNode(id) {
  const tree = usePopupTree();
  const parentId = usePopupParentNodeId();
  useIsoLayoutEffect(() => {
    if (!id) {
      return undefined;
    }
    const node = {
      id,
      parentId
    };
    tree?.addNode(node);
    return () => {
      tree?.removeNode(node);
    };
  }, [tree, id, parentId]);
}
/**
 * Provides parent node context for nested floating elements.
 * @see https://floating-ui.com/docs/FloatingTree
 * @internal
 */
export function PopupTreeNode(props) {
  const {
    children,
    id
  } = props;
  return /*#__PURE__*/_jsx(PopupTreeNodeContext.Provider, {
    value: id,
    children: children
  });
}
/**
 * Provides context for nested floating elements when they are not children of
 * each other on the DOM.
 * This is not necessary in all cases, except when there must be explicit communication between parent and child floating elements. It is necessary for:
 * - The `bubbles` option in the `useDismiss()` Hook
 * - Nested virtual list navigation
 * - Nested floating elements that each open on hover
 * - Custom communication between parent and child floating elements
 * @see https://floating-ui.com/docs/FloatingTree
 * @internal
 */
export function PopupTree(props) {
  const {
    children
  } = props;
  const tree = useRefWithInit(() => new PopupTreeRegistry()).current;
  return /*#__PURE__*/_jsx(PopupTreeContext.Provider, {
    value: tree,
    children: children
  });
}