"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PopupTree = PopupTree;
exports.PopupTreeContext = void 0;
exports.PopupTreeNode = PopupTreeNode;
exports.usePopupNodeId = usePopupNodeId;
exports.usePopupTree = exports.usePopupParentNodeId = void 0;
exports.useRegisterPopupNode = useRegisterPopupNode;
var React = _interopRequireWildcard(require("react"));
var _useId = require("@base-ui/utils/useId");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useRefWithInit = require("@base-ui/utils/useRefWithInit");
var _PopupTreeRegistry = require("./PopupTreeRegistry");
var _jsxRuntime = require("react/jsx-runtime");
const PopupTreeNodeContext = /*#__PURE__*/React.createContext(undefined);
/**
 * Provides a popup tree the caller owns, such as a menu that moves between trees.
 */
if (process.env.NODE_ENV !== "production") PopupTreeNodeContext.displayName = "PopupTreeNodeContext";
const PopupTreeContext = exports.PopupTreeContext = /*#__PURE__*/React.createContext(null);

/**
 * Returns the parent node id for nested floating elements, if available.
 * Returns `null` for top-level floating elements.
 */
if (process.env.NODE_ENV !== "production") PopupTreeContext.displayName = "PopupTreeContext";
const usePopupParentNodeId = () => React.useContext(PopupTreeNodeContext) || null;

/**
 * Returns the nearest popup tree, if available.
 */
exports.usePopupParentNodeId = usePopupParentNodeId;
const usePopupTree = () => React.useContext(PopupTreeContext);

/**
 * Registers a node into the `PopupTree`, returning its id.
 * @see https://floating-ui.com/docs/FloatingTree
 */
exports.usePopupTree = usePopupTree;
function usePopupNodeId() {
  const id = (0, _useId.useId)();
  useRegisterPopupNode(id);
  return id;
}

/**
 * Registers a node with the given id into the `PopupTree`, under the node this hook renders in.
 */
function useRegisterPopupNode(id) {
  const tree = usePopupTree();
  const parentId = usePopupParentNodeId();
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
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
function PopupTreeNode(props) {
  const {
    children,
    id
  } = props;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(PopupTreeNodeContext.Provider, {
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
function PopupTree(props) {
  const {
    children
  } = props;
  const tree = (0, _useRefWithInit.useRefWithInit)(() => new _PopupTreeRegistry.PopupTreeRegistry()).current;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(PopupTreeContext.Provider, {
    value: tree,
    children: children
  });
}