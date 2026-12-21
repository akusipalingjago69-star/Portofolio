"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.CompositeListModel = void 0;
var _empty = require("@base-ui/utils/empty");
/* eslint-disable no-bitwise */

/** The items of one composite list, kept ordered by index in `elementsRef` and `labelsRef`. */
class CompositeListModel {
  // Fields assigned in the constructor are declared rather than initialized, so they are not
  // defined twice: data grids construct one model per cell while rendering.

  /** Starts dirty so the mount commit flushes the registrations collected while mounting. */
  dirty = true;
  #contextValue = null;
  #registrations = null;

  /** Allocated by the first subscription. */
  #listeners = null;

  /** The last flushed snapshot, or `null` before the first flush. */
  #items = null;

  /** The render-order index reserved for the next item that guesses. */
  #nextIndex = 0;
  #observer = null;

  /** The automatically indexed nodes, in order, that `#observer` watches for reorders. */
  #observedNodes = _empty.EMPTY_ARRAY;
  constructor(params) {
    this.elementsRef = params.elementsRef;
    this.labelsRef = params.labelsRef;
    this.onMapChange = params.onMapChange;
    this.requestFlush = params.requestFlush;
  }

  /** The value items register through. Created on first access, as many lists never hold one. */
  get context() {
    this.#contextValue ??= {
      register: (node, registration) => {
        this.#registrations ??= new Map();
        const shadowed = this.#registrations.get(node);
        this.#registrations.set(node, shadowed && shadowed.setIndex !== registration.setIndex ? shareIndex(shadowed, registration) : registration);
        this.#markDirty();
      },
      unregister: node => {
        if (this.#registrations?.delete(node)) {
          this.#markDirty();
        }
      },
      subscribeMapChange: fn => {
        this.#listeners ??= new Set();
        const listeners = this.#listeners;
        listeners.add(fn);
        return () => {
          listeners.delete(fn);
        };
      },
      guessIndex: () => {
        const index = this.#nextIndex;
        this.#nextIndex += 1;
        return index;
      }
    };
    return this.#contextValue;
  }

  /** Moves the items to new refs on the next flush, emptying the previous ones. */
  setRefs(elementsRef, labelsRef) {
    if (this.elementsRef === elementsRef && this.labelsRef === labelsRef) {
      return;
    }
    this.#clearRefs();
    this.elementsRef = elementsRef;
    this.labelsRef = labelsRef;
    // The next flush skips an empty list, so it would not empty refs that arrive with content.
    elementsRef.current.length = 0;
    if (labelsRef) {
      labelsRef.current.length = 0;
    }
    this.dirty = true;
  }

  /** Resolves pending registrations. Call it from the owner's layout effect. */
  flush() {
    this.dirty = false;
    if (!this.#registrations?.size) {
      this.#flushEmpty();
      return;
    }
    const previousItems = this.#items;
    const [items, automaticNodes] = getCompositeListSnapshot(this.#registrations);
    this.#items = items;
    this.#syncRefs(items);

    // The observer's roots follow from the nodes' ancestry, which React only changes by
    // remounting them as new nodes, so an unchanged node order keeps the observer.
    if (!isSameNodeOrder(this.#observedNodes, automaticNodes)) {
      this.#observe(automaticNodes);
    }
    if (previousItems && publishesSameMap(previousItems, items)) {
      return;
    }
    items.forEach(item => {
      if (receivesIndex(item.registration)) {
        item.registration.setIndex(item.index);
      }
    });
    this.#publish(items);
  }

  /**
   * Disconnects the observer and empties the refs. The registrations are kept and the list marked
   * dirty: React 18 Strict Mode replays effects without replaying callback refs, so a replayed
   * mount rebuilds the refs and observation from them. The snapshot is dropped so the replayed
   * flush publishes the map again to owners that emptied what they derived from it.
   */
  dispose() {
    this.#disconnectObserver();
    this.#clearRefs();
    this.#items = null;
    this.dirty = true;
  }

  // Many lists, such as data grid cells, hold no item most of the time. Settling an empty list
  // without sorting or observing keeps them nearly free.
  #flushEmpty() {
    this.#nextIndex = 0;
    if (this.#items?.length === 0) {
      return;
    }
    this.#items = _empty.EMPTY_ARRAY;
    this.#disconnectObserver();
    this.elementsRef.current.length = 0;
    if (this.labelsRef) {
      this.labelsRef.current.length = 0;
    }
    this.#publish(_empty.EMPTY_ARRAY);
  }
  #publish(items) {
    if (!this.#listeners?.size && !this.onMapChange) {
      return;
    }
    const map = createMetadataMap(items);
    this.#listeners?.forEach(listener => listener(map));
    this.onMapChange?.(map);
  }

  // Item refs can attach without the owner rendering. Request one commit for the whole batch.
  #markDirty() {
    if (this.dirty) {
      return;
    }
    this.dirty = true;
    this.requestFlush();
  }
  #syncRefs(items) {
    const elements = this.elementsRef.current;
    const labels = this.labelsRef?.current;
    elements.length = 0;
    if (labels) {
      labels.length = 0;
    }
    items.forEach(item => {
      elements[item.index] = item.element;
      if (labels) {
        labels[item.index] = getLabel(item);
      }
    });
    this.#nextIndex = elements.length;
  }
  #clearRefs() {
    this.elementsRef.current = [];
    if (this.labelsRef) {
      this.labelsRef.current = [];
    }
  }
  #observe(sortedNodes) {
    this.#disconnectObserver();
    this.#observedNodes = sortedNodes;

    // A single item can't reorder.
    if (typeof MutationObserver !== 'function' || sortedNodes.length < 2) {
      return;
    }
    const observer = new MutationObserver(entries => {
      // Only verify the order after a move: a node that was removed and later
      // re-added within the same batch. Additions and removals alone can't
      // change the relative order of the remaining items, and items that mount
      // or unmount re-sort through `register`/`unregister`.
      if (hasMovedNode(entries) && !isInDocumentOrder(sortedNodes)) {
        this.#disconnectObserver();
        this.#markDirty();
      }
    });
    this.#observer = observer;

    // A reorder that changes item indexes must invert at least one adjacent pair
    // from the previous sorted order. Observing each pair's common parent catches
    // both direct item moves and ancestor wrapper moves at the boundary.
    const roots = new Set();
    for (let i = 1; i < sortedNodes.length; i += 1) {
      const root = getCommonAncestor(sortedNodes[i - 1], sortedNodes[i]);
      if (root) {
        roots.add(root);
      }
    }
    roots.forEach(root => observer.observe(root, {
      childList: true
    }));
  }
  #disconnectObserver() {
    this.#observer?.disconnect();
    this.#observer = null;
    this.#observedNodes = _empty.EMPTY_ARRAY;
  }
}
exports.CompositeListModel = CompositeListModel;
const sharedRegistrations = new WeakSet();

// Nested items can attach to one DOM node. The last attached registration owns the entry,
// but every item attached to the node still renders with the node's index, including when the
// owner has an explicit index.
function shareIndex(shadowed, registration) {
  const shared = {
    ...registration,
    setIndex(index) {
      if (receivesIndex(shadowed)) {
        shadowed.setIndex(index);
      }
      if (registration.index === null) {
        registration.setIndex(index);
      }
    }
  };
  sharedRegistrations.add(shared);
  return shared;
}

// An item with an explicit index renders it as is; only automatic items and the items that a
// shared registration shadows need the resolved index.
function receivesIndex(registration) {
  return registration.index === null || sharedRegistrations.has(registration);
}
function getLabel(item) {
  const {
    label,
    textRef
  } = item.registration;
  if (label !== undefined) {
    return label;
  }
  return textRef?.current?.textContent ?? item.element.textContent;
}
function publishesSameMap(previousItems, items) {
  return previousItems.length === items.length && items.every((item, index) => {
    const previousItem = previousItems[index];
    return item.index === previousItem.index && item.element === previousItem.element && item.registration.index === previousItem.registration.index && item.registration.metadata === previousItem.registration.metadata;
  });
}
function createMetadataMap(items) {
  const map = new Map();
  items.forEach(item => {
    map.set(item.element, {
      ...item.registration.metadata,
      index: item.index
    });
  });
  return map;
}
function getCompositeListSnapshot(registrations) {
  const items = [];
  const automaticItems = [];
  registrations.forEach((registration, node) => {
    if (!node.isConnected) {
      return;
    }
    const index = registration.index;
    const item = {
      index: index ?? -1,
      element: node,
      registration
    };
    if (index === null) {
      automaticItems.push(item);
    } else if (index >= 0) {
      items.push(item);
    }
  });
  automaticItems.sort((a, b) => sortByDocumentPosition(a.element, b.element));
  const automaticNodes = automaticItems.map(item => item.element);
  if (items.length === 0) {
    automaticItems.forEach((item, index) => {
      item.index = index;
    });
    return [automaticItems, automaticNodes];
  }
  const reservedIndices = new Set(items.map(item => item.index));
  let nextAutomaticIndex = 0;
  automaticItems.forEach(item => {
    while (reservedIndices.has(nextAutomaticIndex)) {
      nextAutomaticIndex += 1;
    }
    item.index = nextAutomaticIndex;
    items.push(item);
    nextAutomaticIndex += 1;
  });
  items.sort((a, b) => a.index - b.index);
  return [items, automaticNodes];
}
function isSameNodeOrder(a, b) {
  return a.length === b.length && a.every((node, index) => node === b[index]);
}

// A disconnected node has no meaningful document position, so the check skips it.
function isInDocumentOrder(sortedNodes) {
  let previousConnectedNode = null;
  for (const node of sortedNodes) {
    if (!node.isConnected) {
      continue;
    }
    if (previousConnectedNode && sortByDocumentPosition(previousConnectedNode, node) > 0) {
      return false;
    }
    previousConnectedNode = node;
  }
  return true;
}
function getCommonAncestor(firstNode, lastNode) {
  let ancestor = firstNode.parentElement;

  // The `parentElement` walk cannot cross shadow boundaries, so the native
  // `contains` is sufficient here.
  while (ancestor && !ancestor.contains(lastNode)) {
    ancestor = ancestor.parentElement;
  }
  return ancestor;
}
function hasMovedNode(entries) {
  for (const entry of entries) {
    for (let i = 0; i < entry.removedNodes.length; i += 1) {
      if (entry.removedNodes[i].isConnected) {
        return true;
      }
    }
  }
  return false;
}
function sortByDocumentPosition(a, b) {
  // Adjacent siblings are the common case for lists that are already in order, and
  // `compareDocumentPosition` scans siblings from the parent's first child, so sorting
  // a long flat list would otherwise be quadratic.
  if (a.nextElementSibling === b) {
    return -1;
  }
  if (b.nextElementSibling === a) {
    return 1;
  }
  // `DOCUMENT_POSITION_CONTAINED_BY` is always reported alongside `FOLLOWING`, and `CONTAINS`
  // alongside `PRECEDING`, so testing `FOLLOWING` alone orders siblings and nested items alike.
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}