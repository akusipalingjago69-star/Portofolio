'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';

/**
 * Recomputes the scrollbar measurements from the viewport's current geometry.
 */

export const ScrollAreaViewportContext = /*#__PURE__*/React.createContext(undefined);
if (process.env.NODE_ENV !== "production") ScrollAreaViewportContext.displayName = "ScrollAreaViewportContext";
export function useScrollAreaViewportContext() {
  const context = React.useContext(ScrollAreaViewportContext);
  if (context === undefined) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(55, "ScrollAreaViewportContext missing. ScrollAreaViewport parts must be placed within <ScrollArea.Viewport>.") : _formatErrorMessage(55));
  }
  return context;
}