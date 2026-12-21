"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useBaseUIFloating = useBaseUIFloating;
var React = _interopRequireWildcard(require("react"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _reactDom = require("@floating-ui/react-dom");
var _dom = require("@floating-ui/utils/dom");
/**
 * Provides data to position a floating element and context to add interactions.
 * The caller supplies the root store, which owns the reference and floating elements.
 * @see https://floating-ui.com/docs/useFloating
 */
function useBaseUIFloating(options) {
  const {
    rootStore: store
  } = options;
  const anchor = store.useState('anchor');
  const positionerElement = store.useState('positionerElement');
  const anchorElement = store.useState('anchorElement');
  const open = store.useState('open');
  const [positionerAnchor, setPositionerAnchor] = React.useState(null);
  const tree = store.useState('popupTree');
  const storeElements = React.useMemo(() => ({
    reference: anchor,
    floating: positionerElement
  }), [anchor, positionerElement]);
  const position = (0, _reactDom.useFloating)({
    ...options,
    elements: {
      ...storeElements,
      ...(positionerAnchor && {
        reference: positionerAnchor
      })
    }
  });
  const setPositionReference = React.useCallback(node => {
    const computedPositionReference = (0, _dom.isElement)(node) ? {
      getBoundingClientRect: () => node.getBoundingClientRect(),
      getClientRects: () => node.getClientRects(),
      contextElement: node
    } : node;
    // Keep the Positioner's anchor in state when the store also has an anchor, so the store's
    // doesn't replace it on future renders.
    setPositionerAnchor(computedPositionReference);
    position.refs.setReference(computedPositionReference);
  }, [position.refs]);
  const refs = React.useMemo(() => ({
    ...position.refs,
    setPositionReference
  }), [position.refs, setPositionReference]);
  const elements = React.useMemo(() => ({
    ...position.elements,
    domReference: anchorElement
  }), [position.elements, anchorElement]);
  const context = React.useMemo(() => ({
    ...position,
    open,
    refs,
    elements,
    rootStore: store
  }), [position, refs, elements, store, open]);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    store.context.positioning = context;
    const node = tree?.getNode(store.select('popupNodeId'));
    if (node) {
      node.context = context;
    }
  });
  return React.useMemo(() => ({
    ...position,
    context,
    refs,
    elements
  }), [position, refs, elements, context]);
}