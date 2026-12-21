import * as React from 'react';
import type { TransitionStatus } from "../../internals/useTransitionStatus.mjs";
export interface UseNavigationMenuPopupSizeParameters {
  /**
   * Whether the navigation menu is open.
   */
  open: boolean;
  /**
   * The active item's value. A change starts a size transition to the new content.
   */
  value: unknown;
  /**
   * Whether the popup is mounted.
   */
  mounted: boolean;
  /**
   * The popup's transition status.
   */
  transitionStatus: TransitionStatus;
  /**
   * The active content, observed for mutations that change the popup size.
   */
  contentRef: React.RefObject<HTMLElement | null>;
}
export interface UseNavigationMenuPopupSizeReturnValue {
  /**
   * Connect to the popup. The hook writes its `--popup-width` and `--popup-height` variables.
   */
  popupRef: React.RefCallback<HTMLElement>;
  /**
   * Connect to the positioner. The hook writes its `--positioner-width` and
   * `--positioner-height` variables.
   */
  positionerRef: React.RefCallback<HTMLElement>;
}
/**
 * Owns the popup and positioner size variables for the whole navigation menu.
 * The popup is shared by every item, so a single owner runs one size transition at a time:
 * starting a new transition (value switch, content mutation, window resize or close) cancels
 * the pending work of the previous one.
 */
export declare function useNavigationMenuPopupSize(parameters: UseNavigationMenuPopupSizeParameters): UseNavigationMenuPopupSizeReturnValue;