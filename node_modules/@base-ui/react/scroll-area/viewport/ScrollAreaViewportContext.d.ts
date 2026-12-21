import * as React from 'react';
/**
 * Recomputes the scrollbar measurements from the viewport's current geometry.
 */
export type ScrollAreaViewportContext = () => void;
export declare const ScrollAreaViewportContext: React.Context<ScrollAreaViewportContext | undefined>;
export declare function useScrollAreaViewportContext(): ScrollAreaViewportContext;