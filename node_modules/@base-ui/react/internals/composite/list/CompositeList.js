"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.CompositeList = CompositeList;
exports.useCompositeList = useCompositeList;
var _useForcedRerendering = require("@base-ui/utils/useForcedRerendering");
var _useRefWithInit = require("@base-ui/utils/useRefWithInit");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _CompositeListContext = require("./CompositeListContext");
var _CompositeListModel = require("./CompositeListModel");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Tracks the items registered through the returned context and keeps `elementsRef` and
 * `labelsRef` ordered by index. Render the value with `CompositeListContext.Provider`.
 */
function useCompositeList(params) {
  const {
    elementsRef,
    labelsRef,
    onMapChange
  } = params;
  const requestFlush = (0, _useForcedRerendering.useForcedRerendering)();
  const list = (0, _useRefWithInit.useRefWithInit)(() => new _CompositeListModel.CompositeListModel({
    elementsRef,
    labelsRef,
    requestFlush
  })).current;

  // Item refs attach before this effect runs, so flushing here rebuilds the refs before paint
  // and while the originating React event is still inside `act()` in tests.
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    list.onMapChange = onMapChange;
    list.setRefs(elementsRef, labelsRef);
    if (list.dirty) {
      list.flush();
    }
  });
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => () => list.dispose(), [list]);
  return list.context;
}

/**
 * Provides context for a list of items in a composite component.
 */
function CompositeList(props) {
  const context = useCompositeList(props);
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_CompositeListContext.CompositeListContext.Provider, {
    value: context,
    children: props.children
  });
}