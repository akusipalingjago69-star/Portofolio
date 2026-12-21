'use client';

import { useForcedRerendering } from '@base-ui/utils/useForcedRerendering';
import { useRefWithInit } from '@base-ui/utils/useRefWithInit';
import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { CompositeListContext } from "./CompositeListContext.mjs";
import { CompositeListModel } from "./CompositeListModel.mjs";
import { jsx as _jsx } from "react/jsx-runtime";
/**
 * Tracks the items registered through the returned context and keeps `elementsRef` and
 * `labelsRef` ordered by index. Render the value with `CompositeListContext.Provider`.
 */
export function useCompositeList(params) {
  const {
    elementsRef,
    labelsRef,
    onMapChange
  } = params;
  const requestFlush = useForcedRerendering();
  const list = useRefWithInit(() => new CompositeListModel({
    elementsRef,
    labelsRef,
    requestFlush
  })).current;

  // Item refs attach before this effect runs, so flushing here rebuilds the refs before paint
  // and while the originating React event is still inside `act()` in tests.
  useIsoLayoutEffect(() => {
    list.onMapChange = onMapChange;
    list.setRefs(elementsRef, labelsRef);
    if (list.dirty) {
      list.flush();
    }
  });
  useIsoLayoutEffect(() => () => list.dispose(), [list]);
  return list.context;
}

/**
 * Provides context for a list of items in a composite component.
 */
export function CompositeList(props) {
  const context = useCompositeList(props);
  return /*#__PURE__*/_jsx(CompositeListContext.Provider, {
    value: context,
    children: props.children
  });
}