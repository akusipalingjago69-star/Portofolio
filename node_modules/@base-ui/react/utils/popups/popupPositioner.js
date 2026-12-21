"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.usePopupPositioner = usePopupPositioner;
var React = _interopRequireWildcard(require("react"));
var _empty = require("@base-ui/utils/empty");
var _useAnchorPositioning = require("../../internals/useAnchorPositioning");
var _constants = require("../../internals/constants");
var _usePositioner = require("./positioning/usePositioner");
/**
 * The state every popup Positioner shares.
 */

/**
 * Runs what every popup Positioner does: it positions the popup against its anchor, registers the
 * positioner element, and renders it with the shared state.
 * The part adds what is specific to its popup, such as a backdrop or a scroll lock.
 */
function usePopupPositioner(store, componentProps, options) {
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
  const positioning = (0, _useAnchorPositioning.useAnchorPositioning)({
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
    collisionAvoidance: collisionAvoidance ?? _constants.POPUP_COLLISION_AVOIDANCE,
    adaptiveOrigin,
    ...positioningOverrides
  });
  const partState = options.state;
  const partStateValues = partState ? Object.values(partState) : _empty.EMPTY_ARRAY;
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
  const element = (0, _usePositioner.usePositioner)(componentProps, state, {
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