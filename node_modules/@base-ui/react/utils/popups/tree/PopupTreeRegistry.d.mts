import type { ExtendedElements, PopupInteractionContext } from "../types.mjs";
import type { EventEmitter } from "../createEventEmitter.mjs";
/**
 * The events shared by the popups of one popup tree.
 */
export interface PopupTreeEventMap {
  /**
   * A node opened on hover closed after the pointer left it, so its ancestors can close too.
   */
  nodeHoverClose: MouseEvent;
}
export type PopupTreeEvents = EventEmitter<PopupTreeEventMap>;
/**
 * What a popup tree member shares with the other members about its interactions.
 */
type PopupNodeInteraction = Pick<PopupInteractionContext, 'orientation' | 'escapeKeyBubbles' | 'outsidePressBubbles'>;
/**
 * What a popup tree member publishes about itself for the other members: whether it is open, its
 * elements, and the interaction fields the other members read. The node holds the member's
 * positioning context, written in a layout effect after the member renders, so a node the member
 * no longer updates keeps the last `open` and `elements`. The interaction fields are read from the
 * member's interaction store, which its interaction hooks update in place.
 */
export interface PopupNodeSnapshot {
  open: boolean;
  elements: Pick<ExtendedElements, 'floating' | 'domReference'>;
  rootStore: {
    context: PopupNodeInteraction;
  };
}
export interface PopupNodeType {
  id: string | undefined;
  parentId: string | null;
  context?: PopupNodeSnapshot | undefined;
}
/**
 * Keeps the nodes of one popup tree, answers queries about them, and carries the tree's events.
 * `PopupTree` provides it to the popups rendered inside it.
 */
export declare class PopupTreeRegistry {
  /**
   * Every node registered in the tree, including members whose parent is in another family's tree.
   * Only `addNode` and `removeNode` change it.
   */
  readonly nodes: Array<PopupNodeType>;
  readonly events: PopupTreeEvents;
  addNode(node: PopupNodeType): void;
  removeNode(node: PopupNodeType): void;
  /**
   * Returns the node with the given id.
   */
  getNode(id: string | null | undefined): PopupNodeType | undefined;
  /**
   * Returns the descendants of a node, in tree order. With `onlyOpen`, closed descendants are left
   * out, but their own descendants are still searched.
   */
  descendants(id: string | undefined, onlyOpen?: boolean): Array<PopupNodeType>;
  /**
   * Returns the ancestors of a node, nearest first.
   */
  ancestors(id: string | undefined): PopupNodeType[];
  /**
   * Whether an open descendant of a node keeps the dismissal its `bubbleKey` names from bubbling up
   * to it.
   */
  hasBlockingChild(id: string | undefined, bubbleKey: 'escapeKeyBubbles' | 'outsidePressBubbles'): boolean;
  /**
   * Whether the popup of a descendant of a node contains the target.
   * @param includeClosed Whether closed descendants count too. Only open ones do by default.
   * @param includeTriggers Whether a descendant's trigger counts as well as its popup.
   */
  descendantContains(id: string | undefined, target: Element | null | undefined, includeClosed?: boolean, includeTriggers?: boolean): boolean;
}
export {};