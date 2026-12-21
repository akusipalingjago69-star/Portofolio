"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useCompositeListItem = useCompositeListItem;
var React = _interopRequireWildcard(require("react"));
var _useRefWithInit = require("@base-ui/utils/useRefWithInit");
var _CompositeListContext = require("./CompositeListContext");
/**
 * Used to register a list item and its index (DOM position) in the `CompositeList`.
 */
function useCompositeListItem(params = {}) {
  const {
    guess,
    label,
    metadata,
    textRef,
    index: externalIndex,
    list
  } = params;
  const contextList = (0, _CompositeListContext.useCompositeListContext)();
  const {
    register,
    unregister,
    guessIndex
  } = list ?? contextList;

  // Guess the index from the render order. This avoids a re-render after mount for
  // flat lists rendered in DOM order; when the guess is wrong (grouped or out-of-order
  // rendering), the commit flush corrects it before paint. Strict Mode invokes the
  // initializer twice per render, so the guess is scoped to the render to reserve one index.
  let guessedIndex = -1;
  const [internalIndex, setInternalIndex] = React.useState(externalIndex == null && guess ? () => {
    if (guessedIndex === -1) {
      guessedIndex = guessIndex();
    }
    return guessedIndex;
  } : -1);
  const index = externalIndex ?? internalIndex;
  const handle = (0, _useRefWithInit.useRefWithInit)(() => createHandle(internalIndex, setInternalIndex)).current;

  // Deliberately identity-sensitive: nested items sharing one DOM node rely on ref attachment
  // order to decide which registration wins, and republishing from an effect instead would let
  // an inner item's later update silently take ownership from the outer one.
  const ref = React.useCallback(node => {
    if (handle.element) {
      unregister(handle.element);
    }
    handle.element = node;
    if (node) {
      register(node, {
        metadata: metadata ?? null,
        index: externalIndex ?? null,
        label,
        textRef,
        setIndex: handle.setIndex
      });
    }
  }, [externalIndex, register, unregister, metadata, label, textRef, handle]);
  return {
    ref,
    index
  };
}
function createHandle(initialIndex, setInternalIndex) {
  const handle = {
    element: null,
    index: initialIndex,
    setIndex(index) {
      // React only bails out of a same-value update eagerly when the fiber has no pending work,
      // so an unchanged index is filtered here to spare the item a render.
      if (handle.index !== index) {
        handle.index = index;
        setInternalIndex(index);
      }
    }
  };
  return handle;
}