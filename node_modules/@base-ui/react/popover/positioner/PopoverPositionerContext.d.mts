import * as React from 'react';
import type { Side, Align } from "../../internals/useAnchorPositioning.mjs";
import type { PopupPositioningContext } from "../../utils/popups/types.mjs";
export interface PopoverPositionerContext {
  side: Side;
  align: Align;
  arrowRef: React.RefCallback<Element>;
  arrowUncentered: boolean;
  arrowStyles: React.CSSProperties;
  context: PopupPositioningContext;
}
export declare const PopoverPositionerContext: React.Context<PopoverPositionerContext | undefined>;
export declare function usePopoverPositionerContext(): PopoverPositionerContext;