import type * as React from 'react';
/**
 * Returns a blur handler for triggers and links that closes the menu when focus leaves it.
 */
export declare function useFocusOutClose(): (event: React.FocusEvent<HTMLElement>) => void;