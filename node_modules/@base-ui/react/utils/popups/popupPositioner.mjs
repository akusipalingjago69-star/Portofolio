'use client';

import * as React from 'react';
import { EMPTY_ARRAY } from '@base-ui/utils/empty';
import { useAnchorPositioning } from "../../internals/useAnchorPositioning.mjs";
import { POPUP_COLLISION_AVOIDANCE } from "../../internals/constants.mjs";
import { usePositioner } from "./positioning/usePositioner.mjs";

/**
 * The state every popup Positioner shares.
 */

/**
 * Runs what every popup Positioner does: it positions the popup against its anchor, registers the
 * positioner element, and renders it with the shared state.
 * The part adds what is specific to its popup, such as a backdrop or a scroll lock.
 */
export function usePopupPositioner(store, componentProps, options) {
  const {
    render,
    className,
    style,
    anchor,
    positionMethod,
    side,
    align,
    sideOffset,
    alignOffset,
    collisionBoundary,
    collisionPadding,
    arrowPadding,
    sticky,
    disableAnchorTracking,
    collisionAvoidance,
    ...elementProps
  } = componentProps;
  const {
    forwardedRef,
    keepMounted,
    positioning: positioningOverrides
  } = options;
  const open = store.useState('open');
  const mounted = store.useState('mounted');
  const transitionStatus = store.useState('transitionStatus');
  const instantType = store.useState('instantType');
  const adaptiveOrigin = store.useState('adaptiveOrigin');
  const positioning = useAnchorPositioning({
    anchor,
    interactionStore: store,
    positionMethod,
    mounted,
    side,
    sideOffset,
    align,
    alignOffset,
    arrowPadding,
    collisionBoundary,
    collisionPadding,
    sticky,
    disableAnchorTracking,
    keepMounted,
    collisionAvoidance: collisionAvoidance ?? POPUP_COLLISION_AVOIDANCE,
    adaptiveOrigin,
    ...positioningOverrides
  });
  const partState = options.state;
  const partStateValues = partState ? Object.values(partState) : EMPTY_ARRAY;
  const state = React.useMemo(() => ({
    open,
    side: positioning.side,
    align: positioning.align,
    anchorHidden: positioning.anchorHidden,
    instant: instantType,
    ...partState
  }),
  // The part's state is a new object on every render, so it's compared by its values. A part
  // passes the same keys on every render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [open, positioning.side, positioning.align, positioning.anchorHidden, instantType,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ...partStateValues]);
  const element = usePositioner(componentProps, state, {
    styles: positioning.positionerStyles,
    transitionStatus,
    props: elementProps,
    refs: [forwardedRef, store.useStateSetter('positionerElement')],
    hidden: !mounted,
    inert: options.inert ?? !open
  });
  return {
    element,
    positioning,
    open,
    mounted
  };
}