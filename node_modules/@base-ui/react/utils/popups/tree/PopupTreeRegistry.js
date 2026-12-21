"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PopupTreeRegistry = void 0;
var _shadowDom = require("@base-ui/utils/shadowDom");
var _createEventEmitter = require("../createEventEmitter");
/**
 * The events shared by the popups of one popup tree.
 */

/**
 * What a popup tree member shares with the other members about its interactions.
 */

/**
 * What a popup tree member publishes about itself for the other members: whether it is open, its
 * elements, and the interaction fields the other members read. The node holds the member's
 * positioning context, written in a layout effect after the member renders, so a node the member
 * no longer updates keeps the last `open` and `elements`. The interaction fields are read from the
 * member's interaction store, which its interaction hooks update in place.
 */

/**
 * Keeps the nodes of one popup tree, answers queries about them, and carries the tree's events.
 * `PopupTree` provides it to the popups rendered inside it.
 */
class PopupTreeRegistry {
  /**
   * Every node registered in the tree, including members whose parent is in another family's tree.
   * Only `addNode` and `removeNode` change it.
   */
  nodes = [];
  events = (0, _createEventEmitter.createEventEmitter)();
  addNode(node) {
    this.nodes.push(node);
  }
  removeNode(node) {
    const index = this.nodes.indexOf(node);
    if (index !== -1) {
      this.nodes.splice(index, 1);
    }
  }

  /**
   * Returns the node with the given id.
   */
  getNode(id) {
    return this.nodes.find(node => node.id === id);
  }

  /**
   * Returns the descendants of a node, in tree order. With `onlyOpen`, closed descendants are left
   * out, but their own descendants are still searched.
   */
  descendants(id, onlyOpen = true) {
    return this.nodes.filter(node => node.parentId === id).flatMap(child => [...(!onlyOpen || child.context?.open ? [child] : []), ...this.descendants(child.id, onlyOpen)]);
  }

  /**
   * Returns the ancestors of a node, nearest first.
   */
  ancestors(id) {
    const allAncestors = [];
    let node = this.getNode(this.getNode(id)?.parentId);
    while (node) {
      allAncestors.push(node);
      node = this.getNode(node.parentId);
    }
    return allAncestors;
  }

  /**
   * Whether an open descendant of a node keeps the dismissal its `bubbleKey` names from bubbling up
   * to it.
   */
  hasBlockingChild(id, bubbleKey) {
    return this.descendants(id).some(child => !child.context.rootStore.context[bubbleKey]);
  }

  /**
   * Whether the popup of a descendant of a node contains the target.
   * @param includeClosed Whether closed descendants count too. Only open ones do by default.
   * @param includeTriggers Whether a descendant's trigger counts as well as its popup.
   */
  descendantContains(id, target, includeClosed = false, includeTriggers = false) {
    return this.descendants(id, !includeClosed).some(node => (0, _shadowDom.contains)(node.context?.elements.floating, target) || includeTriggers && (0, _shadowDom.contains)(node.context?.elements.domReference, target));
  }
}
exports.PopupTreeRegistry = PopupTreeRegistry;