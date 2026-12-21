import type * as React from 'react';
import type { Middleware } from '@floating-ui/react-dom';
/**
 * Based on Floating UI's arrow middleware. The floating element is always the
 * offset parent, and the padding is the same on both ends of the axis.
 * @see https://floating-ui.com/docs/arrow
 */
export declare const arrow: (arrowRef: React.RefObject<Element | null>, padding: number) => Middleware;