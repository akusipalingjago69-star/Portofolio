import * as React from 'react';
import type { useAnchorPositioning } from "../../internals/useAnchorPositioning.mjs";
export interface NavigationMenuPositionerContext extends ReturnType<typeof useAnchorPositioning> {
  /**
   * Connects the popup to the positioner's size transitions.
   */
  popupSizeRef: React.RefCallback<HTMLElement>;
}
export declare const NavigationMenuPositionerContext: React.Context<NavigationMenuPositionerContext | undefined>;
export declare function useNavigationMenuPositionerContext(optional: true): NavigationMenuPositionerContext | undefined;
export declare function useNavigationMenuPositionerContext(optional?: false): NavigationMenuPositionerContext;