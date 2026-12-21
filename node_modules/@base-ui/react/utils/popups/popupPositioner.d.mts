import * as React from 'react';
import type { ReactStore } from '@base-ui/utils/store';
import type { Align, Side, UseAnchorPositioningParameters, UseAnchorPositioningReturnValue, UseAnchorPositioningSharedParameters } from "../../internals/useAnchorPositioning.mjs";
import type { BaseUIComponentProps } from "../../internals/types.mjs";
import type { AdaptiveOriginMiddleware } from "./positioning/adaptiveOriginConstants.mjs";
import type { PositioningInteractionStore } from "./types.mjs";
import type { PopupStoreContext, PopupStoreSelectors, PopupStoreState } from "./store.mjs";
/**
 * The state every popup Positioner shares.
 */
export interface PopupPositionerState {
  open: boolean;
  side: Side;
  align: Align;
  anchorHidden: boolean;
  instant: string | undefined;
}
type PopupPositionerStoreState = PopupStoreState<unknown> & {
  instantType: string | undefined;
  adaptiveOrigin: AdaptiveOriginMiddleware | undefined;
};
type PopupPositionerStore = ReactStore<PopupPositionerStoreState, PopupStoreContext<never>, PopupStoreSelectors & {
  instantType: (state: PopupPositionerStoreState) => string | undefined;
  adaptiveOrigin: (state: PopupPositionerStoreState) => AdaptiveOriginMiddleware | undefined;
}> & PositioningInteractionStore;
export interface UsePopupPositionerOptions<State extends PopupPositionerState> {
  forwardedRef: React.ForwardedRef<HTMLDivElement>;
  /**
   * Whether the popup stays mounted while closed.
   */
  keepMounted: boolean;
  /**
   * Positioning parameters that replace the props, such as values derived from the popup's parent.
   */
  positioning?: Partial<Omit<UseAnchorPositioningParameters, 'interactionStore' | 'mounted' | 'keepMounted' | 'adaptiveOrigin'>> | undefined;
  /**
   * State that the part adds to or changes in the shared state.
   */
  state?: Omit<State, keyof PopupPositionerState> & Partial<PopupPositionerState> | undefined;
  /**
   * Whether the positioner ignores pointer events.
   * @default !open
   */
  inert?: boolean | undefined;
}
export interface UsePopupPositionerReturnValue {
  element: React.ReactElement;
  positioning: UseAnchorPositioningReturnValue;
  open: boolean;
  mounted: boolean;
}
/**
 * Runs what every popup Positioner does: it positions the popup against its anchor, registers the
 * positioner element, and renders it with the shared state.
 * The part adds what is specific to its popup, such as a backdrop or a scroll lock.
 */
export declare function usePopupPositioner<State extends PopupPositionerState>(store: PopupPositionerStore, componentProps: BaseUIComponentProps<'div', State> & UseAnchorPositioningSharedParameters, options: UsePopupPositionerOptions<State>): UsePopupPositionerReturnValue;
export {};