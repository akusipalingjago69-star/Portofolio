import * as React from 'react';
import { PopupTreeRegistry } from "./PopupTreeRegistry.mjs";
/**
 * Provides a popup tree the caller owns, such as a menu that moves between trees.
 */
export declare const PopupTreeContext: React.Context<PopupTreeRegistry | null>;
/**
 * Returns the parent node id for nested floating elements, if available.
 * Returns `null` for top-level floating elements.
 */
export declare const usePopupParentNodeId: () => string | null;
/**
 * Returns the nearest popup tree, if available.
 */
export declare const usePopupTree: () => PopupTreeRegistry | null;
/**
 * Registers a node into the `PopupTree`, returning its id.
 * @see https://floating-ui.com/docs/FloatingTree
 */
export declare function usePopupNodeId(): string | undefined;
/**
 * Registers a node with the given id into the `PopupTree`, under the node this hook renders in.
 */
export declare function useRegisterPopupNode(id: string | undefined): void;
export interface PopupTreeNodeProps {
  children?: React.ReactNode;
  id: string | undefined;
}
export interface PopupTreeProps {
  children?: React.ReactNode;
}